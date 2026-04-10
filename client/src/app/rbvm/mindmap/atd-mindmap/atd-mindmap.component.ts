import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  AfterViewInit,
  ChangeDetectorRef,
} from '@angular/core';
import * as d3 from 'd3';
import { CommonService } from '../../../services/common.service';
import { MessageService } from 'primeng/api';
import { Subscription, Subject } from 'rxjs';
import { debounceTime, switchMap } from 'rxjs/operators';
import { SankeyController, Flow } from 'chartjs-chart-sankey';
import { HttpClient } from '@angular/common/http';
import { Chart, ChartConfiguration, ChartData } from 'chart.js';
import { LoaderService } from '../../../services/loader.service';
import * as echarts from 'echarts';

interface Node {
  id: string;
  type: string;
  description?: string;
  children?: Node[];
  visible: boolean;
}
interface TreeNode {
  name: string;
  children: TreeNode[];
  value?: number;
}

interface Link {
  source: d3.HierarchyPointNode<Node>;
  target: d3.HierarchyPointNode<Node>;
}

@Component({
  selector: 'app-atd-mindmap',
  templateUrl: './atd-mindmap.component.html',
  styleUrls: ['./atd-mindmap.component.scss'],
})
export class ATDMindmapComponent implements OnInit, AfterViewInit {
  @ViewChild('chart', { static: false }) private chartContainer?: ElementRef;
  @ViewChild('sankeyChart') private chartRef!: ElementRef;
  private svg: any;
  private g: any;
  private root!: d3.HierarchyPointNode<Node>;
  private treeLayout = d3.tree<Node>().nodeSize([100, 500]);
  scanner: string = 'tenable';
  zoneId: number = 1;
  scannerId: number = 1;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;

  public searchIP: string = '10.0.20.47';
  public filteredIps: string[] = [];
  isSearchClicked: boolean = false;
  public lastSearchedIP: string = '';
  isLoading: boolean = true;
  isSankeyChart: boolean = false;
  isChartGraph: boolean = true;
  chartReference: any;

  private searchSubjectIP: Subject<string> = new Subject<string>(); // New search subject for IP dropdown
  private _subscriptions: Subscription[] = [];
  private chartUpdateSubject: Subject<void> = new Subject<void>();
  myChart: any;
  data: any;
  constructor(
    private commonService: CommonService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef,
    private loaderService: LoaderService
  ) {
    Chart.register(SankeyController, Flow);
    this.chartUpdateSubject.pipe(debounceTime(400)).subscribe(() => {
      // this.fetchDataAndCreateChart();
    });
  }

  ngOnInit(): void {
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
      const newScanRefNumber = Number(this.commonService.currentRefNumber);
      if (
        newScanRefNumber !== this.previousScanRefNumber ||
        this.zoneId !== this.previousZoneId ||
        this.scannerId !== this.previousScannerId
      ) {
        this.previousScanRefNumber = newScanRefNumber;
        this.previousZoneId = this.zoneId;
        this.previousScannerId = this.scannerId;
        Chart.register(SankeyController, Flow);
      }
    });
    this._subscriptions.push(zoneScannerSub);
    // Setting up dynamic search for IPs
    this.setupIPSearch();
    this.triggerSearch();
    this.fetchDataAndCreateChart();
  }

  // New method to set up the IP search with debouncing
  setupIPSearch(): void {
    this.searchSubjectIP
      .pipe(
        debounceTime(500), // Wait for 500ms after the user stops typing
        switchMap((query) =>
          query
            ? this.commonService.commonApiMethod('assetUrl', 
                'GET',
                'riskLifeCycleSearch',
                { query }
              )
            : ''
        )
      )
      .subscribe(
        (res: any) => {
          if (res?.result) {
            this.filteredIps = res.result.map(
              (item: { IpAddress: string[] }) => item.IpAddress[0]
            );
          } else {
            this.filteredIps = [];
          }
        },
        (err: any) => {
          console.error('Error fetching IP addresses:', err);
          this.filteredIps = [];
        }
      );
  }

  ngAfterViewInit(): void {

  }

  initializeMindmap(): void {
    if (!this.chartContainer) {
      console.error('Chart container is not initialized');
      return;
    }

    // Clear the existing SVG if it already exists to prevent duplication
    d3.select(this.chartContainer.nativeElement).select('svg').remove();

    const element = this.chartContainer.nativeElement;
    this.svg = d3
      .select(element)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '200vh');

    this.g = this.svg.append('g').attr('transform', 'translate(100, 100)');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event) => {
        this.g.attr('transform', event.transform);
      });

    this.svg.call(zoom);

    const width = element.clientWidth;
    const height = element.clientHeight;
    const scale = 0.5;
    const translateX = width / 2 - (scale * width) / 2;
    const translateY = height / 2 - (scale * height) / 2;

    this.svg.call(
      zoom.transform,
      d3.zoomIdentity.translate(translateX, translateY).scale(scale)
    );
  }

  // Triggered when user types in the search input
  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input?.value) {
      const query = input.value;
      if (query.trim()) {
        this.searchSubjectIP.next(query); // Pass the user input to the search subject
      }
    }
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.triggerSearch();
    }
  }

  onFormSubmit(): void {
    this.triggerSearch();
  }

  triggerSearch(): void {
    if (!this.searchIP) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please enter a valid IP address.',
      });
      return;
    }

    // Compare the current IP with the last searched IP
    if (this.searchIP === this.lastSearchedIP) {
      // If the IP is the same, do nothing
      this.messageService.add({
        severity: 'info',
        summary: 'Info',
        detail: 'This IP is already displayed.',
      });
      return;
    }

    // If the IP is different, reset the mindmap and update the last searched IP
    this.lastSearchedIP = this.searchIP;

    if (!this.isSearchClicked) {
      // Only initialize the mindmap on the first search
      this.isSearchClicked = true;
      this.cdr.detectChanges();

    }
    this.loadSearchResults();
  }

  loadSearchResults(): void {
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'atdIpDetails', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.searchIP,
      })
      .subscribe({
        next: (data) => {
          if (!data.payload || data.payload.length === 0) {
            this.clearMindmap(); // Clear the mindmap if no data is found
            this.messageService.add({
              severity: 'info',
              summary: 'Information',
              detail: 'No information available for the provided IP address.',
            });
            return;
          }

          let rootNode: Node = {
            id: this.searchIP,
            type: 'IP',
            children: [],
            visible: true,
          };

          if (this.scanner == 'tenable') {
            data.payload.forEach((item: { name: any }) => {
              rootNode.children?.push({
                id: item.name,
                type: 'CVE',
                children: [],
                visible: true,
              });
            });
          } else {
            data.payload.forEach((item: { cveID: any }) => {
              rootNode.children?.push({
                id: item.cveID,
                type: 'CVE',
                children: [],
                visible: true,
              });
            });
          }

          this.root = this.treeLayout(d3.hierarchy(rootNode));
          this.update(); // Update the mindmap with new data
        },
        error: (err) => {
          console.error('Failed to fetch data:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Server Error',
          });
        },
      });
  }

  clearMindmap(): void {
    if (this.svg) {
      // Clear the mindmap by removing all child elements in the SVG
      this.g.selectAll('*').remove();
    }
    this.isSearchClicked = false; // Reset flag to allow proper re-render on next valid search
  }

  filterIPs(event: any): void {
    this.isSearchClicked = false;
    const query = event.query;
    this.filteredIps = this.filteredIps.filter((ip) => ip.includes(query));
  }

  nodeClickHandler(event: MouseEvent, node: d3.HierarchyPointNode<Node>): void {
    event.stopPropagation();
    if (!node.data.children || node.data.children.length === 0) {
      this.fetchChildren(node);
    } else {
      this.toggleVisibility(node, !node.data.visible);
    }
  }

  fetchChildren(node: d3.HierarchyPointNode<Node>): void {
    if (node.data.type === 'CVE') {
      this.commonService
        .commonApiMethod('assetUrl', 'GET', 'ttpDetailsByVulnerability', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          vultitle: node.data.id,
        })
        .subscribe((data) => {
          if (!data.payload || data.payload.length === 0) {
            this.messageService.add({
              severity: 'info',
              summary: 'Information',
              detail: 'No attack techniques available for this CVE.',
            });
            return;
          }

          node.data.children = data.payload.map(
            (item: {
              techniqueDescription: any;
              techniqueRefURL: any;
              techniqueID: any;
            }) => ({
              id: item.techniqueID,
              type: 'Attack Technique',
              refUrl: item.techniqueRefURL,
              description: item.techniqueDescription,
              children: [],
              visible: false,
            })
          );
          node.data.visible = true;
          this.updateHierarchy();
        });
    } else if (node.data.type === 'Attack Technique') {
      this.commonService
        .commonApiMethod('assetUrl', 'GET', 'ttpDetailsByAttackId', {
          zoneId: this.zoneId,
          scannerId: this.scannerId,
          attacktechniqueid: node.data.id,
        })
        .subscribe((data) => {
          if (!data.payload || data.payload.length === 0) {
            this.messageService.add({
              severity: 'info',
              summary: 'Information',
              detail:
                'No defend techniques available for this attack technique.',
            });
            return;
          }

          node.data.children = data.payload.map(
            (item: {
              defendTechniqueDescription: any;
              defendTechniqueName: any;
            }) => ({
              id: item.defendTechniqueName,
              type: 'Defend Technique',
              description: item.defendTechniqueDescription,
              children: [],
              visible: false,
            })
          );
          node.data.visible = true;
          this.updateHierarchy();
        });
    }
  }

  toggleVisibility(
    node: d3.HierarchyPointNode<Node>,
    isVisible: boolean
  ): void {
    node.data.visible = isVisible;
    if (node.children) {
      node.children.forEach((child) => this.toggleVisibility(child, isVisible));
    }
    this.updateHierarchy();
  }

  updateHierarchy(): void {
    this.root = this.treeLayout(d3.hierarchy(this.root.data));
    this.update();
  }

  update(): void {
    if (!this.g) {
      console.error('SVG group element is not initialized');
      return;
    }

    this.g.selectAll('*').remove();

    const links: Link[] = this.root.links().map((link) => ({
      source: link.source,
      target: link.target,
    }));

    const nodes = this.root.descendants();

    this.g
      .selectAll('.link')
      .data(links)
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr(
        'd',
        (d: {
          source: d3.HierarchyPointNode<Node>;
          target: d3.HierarchyPointNode<Node>;
        }) => {
          const sourceWidth = this.getNodeWidth(d.source);
          const targetWidth = this.getNodeWidth(d.target);
          const startX = d.source.y + sourceWidth / 2;
          const startY = d.source.x;
          const endX = d.target.y - targetWidth / 2;
          const endY = d.target.x;

          const controlPointOffset = 150;

          return `M${startX},${startY}C${
            startX + controlPointOffset
          },${startY} ${endX - controlPointOffset},${endY} ${endX},${endY}`;
        }
      )
      .style('stroke', 'goldenrod')
      .style('stroke-width', '2px')
      .style('fill', 'none');

    const node = this.g
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (d: { y: any; x: any }) => `translate(${d.y},${d.x})`)
      .style('cursor', (d: d3.HierarchyPointNode<Node>) => {
        return d.children || d.data.children?.length ? 'pointer' : 'default';
      });

    node
      .append('rect')
      .attr('x', (d: any) => -this.getNodeWidth(d) / 2)
      .attr('y', -15)
      .attr('width', (d: any) => this.getNodeWidth(d))
      .attr('height', 30)
      .attr('rx', 10)
      .attr('fill', 'transparent')
      .attr('stroke', 'var(--text-color)');

    const foreignObject = node
      .append('foreignObject')
      .attr('x', (d: any) => -this.getNodeWidth(d) / 2)
      .attr('y', -15)
      .attr('width', (d: any) => this.getNodeWidth(d))
      .attr('height', 30)
      .style('overflow', 'visible');

    const foDiv = foreignObject
      .append('xhtml:div')
      .style('display', 'flex')
      .style('align-items', 'center')
      .style('justify-content', 'center')
      .style('width', '100%')
      .style('height', '100%');

    foDiv
      .append('div')
      .style('font-family', 'FontAwesome')
      .style('font-size', '14px')
      .style('color', (d: { data: { type: string } }) => {
        switch (d.data.type) {
          case 'IP':
            return '#4da3ff';
          case 'CVE':
            return '#ff6b6b';
          case 'Attack Technique':
            return '#ff6b6b';
          case 'Defend Technique':
            return '#36a836';
          default:
            return '#ffffff';
        }
      })
      .style('margin-right', '5px')
      .html((d: { data: { type: string } }) => {
        switch (d.data.type) {
          case 'IP':
            return '<i class="fa fa-server"></i>';
          case 'CVE':
            return '<i class="fa fa-bug"></i>';
          case 'Attack Technique':
            return '<i class="fa fa-bomb"></i>';
          case 'Defend Technique':
            return '<i class="fa fa-shield"></i>';
          default:
            return '<i class="fa fa-circle"></i>';
        }
      });

    foDiv
      .append('span')
      .text((d: { data: { type: string; id: string } }) => {
        if (d.data.type === 'IP' || d.data.type === 'CVE') {
          return `${d.data.id}`;
        } else {
          return `${d.data.type}: ${d.data.id}`;
        }
      })
      .style('font-size', '12px')
      .style('color', '#ffffff')
      .style('text-anchor', 'middle');

    node.on('click', (event: any, d: d3.HierarchyPointNode<Node>) =>
      this.nodeClickHandler(event, d)
    );
  }

  getNodeWidth(d: d3.HierarchyPointNode<Node>): number {
    const text =
      d.data.type === 'IP' || d.data.type === 'CVE'
        ? d.data.id
        : `${d.data.type}: ${d.data.id}`;
    const approximateCharacterWidth = 8;
    return Math.max(100, text.length * approximateCharacterWidth + 30);
  }

  toggleChartType(event: any) {
    this.isSankeyChart = event.checked;
    this.isChartGraph = !this.isSankeyChart;
    this.fetchDataAndCreateChart();
  }

  fetchDataAndCreateChart(): void {
    this.loaderService.show();
    this.isLoading = true;
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'riskLifeCycleSearchByIP', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.searchIP,
      })
      .subscribe(
        (data: any) => {
          this.isLoading = false;
          this.data = data;
          if (this.isSankeyChart) {
            this.createSankeyChart(this.data);
          } else {
            this.createTreeChart(this.data);
          }
          this.loaderService.hide();
        },
        (error) => {
          this.isLoading = false;
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load data',
          });
        }
      );
  }

  createSankeyChart(data: any): void {
    const flows: any[] = [];
    const payload = data.payload;
    const source = this.searchIP;

    const maxVulnerabilities = 10;
    const vulnerabilities = Object.keys(payload).slice(0, maxVulnerabilities);

    vulnerabilities.forEach((vulnerability) => {
      const truncatedVulnerability = this.truncateText(vulnerability, 5);
      const flowValue = 50;
      flows.push({
        from: source,
        to: truncatedVulnerability,
        flow: flowValue,
        originalText: vulnerability,
      });
      const attackDefendDetails = payload[vulnerability];

      const maxAttackTechniques = 5;
      const attackTechniques = Object.keys(attackDefendDetails).slice(
        0,
        maxAttackTechniques
      );

      attackTechniques.forEach((attackTechnique) => {
        const truncatedAttackTechnique = this.truncateText(attackTechnique, 5); // Truncate attack technique text

        flows.push({
          from: truncatedVulnerability,
          to: truncatedAttackTechnique,
          flow: flowValue,
          originalText: attackTechnique,
        });

        attackDefendDetails[attackTechnique].forEach((defend: any) => {
          flows.push({
            from: attackTechnique,
            to: defend.defendTechniqueID,
            flow: flowValue,
          });
        });
      });
    });

    const chartData: ChartData = {
      datasets: [
        {
          label: 'RLCM',
          data: flows,
          colorFrom: (ctx) =>
            this.getColorFrom(ctx.dataset.data[ctx.dataIndex].from),
          colorTo: (ctx) => this.getColorTo(ctx.dataset.data[ctx.dataIndex].to),
          borderWidth: 0,
          borderColor: 'black',
          color: 'white',
          size: 'max',
          borderAlign: 'center',
          font: {
            size: 11,
          },
        },
      ],
    };

    const chartConfig: ChartConfiguration = {
      type: 'sankey',
      data: chartData,
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: (tooltipItem: any) => {
                const { from, to, originalText } = tooltipItem.raw;
                return originalText ? `${originalText}` : `${from} → ${to}`;
              },
            },
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: 'white',
            bodyColor: 'white',
          },
        },
      },
    };

    if (this.chartRef.nativeElement.chart) {
      this.chartRef.nativeElement.chart.data = chartData;
      this.chartRef.nativeElement.chart.update();
    } else {
      new Chart(this.chartRef.nativeElement, chartConfig);
    }
  }

  truncateText(text: string, wordLimit: number): string {
    const words = text.split(' ');
    return (
      words.slice(0, wordLimit).join(' ') +
      (words.length > wordLimit ? '...' : '')
    );
  }

  createTreeChart(data: any): void {
    const payload = data.payload;
    const source = this.searchIP;

    const root: TreeNode = {
      name: source,
      children: [],
    };
    const maxVulnerabilities = 10;
    const vulnerabilities = Object.keys(payload).slice(0, maxVulnerabilities);

    vulnerabilities.forEach((vulnerability) => {
      const vulnerabilityNode: TreeNode = {
        name: vulnerability,
        children: [],
      };

      const attackDefendDetails = payload[vulnerability];

      const maxAttackTechniques = 10;
      const attackTechniques = Object.keys(attackDefendDetails).slice(
        0,
        maxAttackTechniques
      );

      attackTechniques.forEach((attackTechnique) => {
        const attackTechniqueNode: TreeNode = {
          name: attackTechnique,
          children: [],
        };

        attackDefendDetails[attackTechnique].forEach((defend: any) => {
          attackTechniqueNode.children.push({
            name: defend.defendTechniqueID,
            value: 30,
          } as TreeNode);
        });

        vulnerabilityNode.children.push(attackTechniqueNode);
      });

      root.children.push(vulnerabilityNode);
    });

    this.renderTreeChart(root);
  }

  renderTreeChart(data:any): void {
    const chartDom = document.getElementById('treeChart')!;
    const myChart = echarts.init(chartDom);
  
    myChart.showLoading();

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'item',
        triggerOn: 'mousemove',
      },
      series: [
        {
          type: 'tree',
          data: [data], 
          top: '5%',
          left: '5%',
          bottom: '5%',
          right: '10%',
          symbolSize: 10,
          itemStyle: {
            color: '#1f78b4', 
            borderColor: '#ffffff', 
            borderWidth: 1,
          },
          label: {
            position: 'top',
            verticalAlign: 'bottom',
            fontSize: 10,
            color: 'white',
            overflow: 'truncate',
            formatter: (params: any) => {
              const text = params.name;
              const words = text.split(' ');
              return words.length > 4
                ? words.slice(0, 2).join(' ') + '...'
                : text;
            },
          },
          tooltip: {
            trigger: 'item',
            formatter: (params: any) => {
              return params.name;
            },
          },
          leaves: {
            label: {
              position: 'right',
              verticalAlign: 'bottom',
              align: 'right',
              fontSize: 10,
              color: 'white',
              offset: [+15, 0],
            },
          },
          emphasis: {
            focus: 'descendant',
          },
          expandAndCollapse: true,
          animationDuration: 850,
          animationDurationUpdate: 750,
          lineStyle: {
            color: '#33CCFF',
            width: 1,
            type: 'solid',
          },
        },
      ],
    };
  
    myChart.setOption(option);
    myChart.hideLoading();
  }

  getColorFrom(from: string): string {
    if (from === this.searchIP) {
      return 'rgb(255, 64, 0)';
    }
    if (from.includes('T1')) {
      return 'rgba(68, 207, 209, 0.7)';
    }

    return 'rgba(214, 7, 7, 0.7)';
  }

  getColorTo(to: string): string {
    if (to.includes('D3-')) {
      return 'rgb(255, 0, 0)';
    }

    return 'rgba(62, 201, 243, 0.7)';
  }
  // getColorFrom(from: string): string {
  //   if (from === this.searchIP) {
  //     return 'rgba(0, 0, 255, 0.7)';
  //   }
  //   if (from.includes('T1')) {
  //     return 'rgba(255, 0, 0, 0.7)';
  //   }

  //   return 'rgba(0, 0, 255, 0.7)';
  // }

  // getColorTo(to: string): string {
  //   if (to.includes('D3-')) {
  //     return 'rgba(0, 255, 0, 0.7)';
  //   }

  //   return 'rgba(255, 0, 0, 0.7)';
  // }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
    if (this.chartRef?.nativeElement?.chart) {
      this.chartRef.nativeElement.chart.destroy();
    }
  }
}
