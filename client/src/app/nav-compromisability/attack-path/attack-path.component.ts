import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as d3 from 'd3';
import { CommonService } from '../../services/common.service';
import { Subscription } from 'rxjs';
import { DialogService } from 'primeng/dynamicdialog';
import { AttackPathListingComponent } from './attack-path-listing/attack-path-listing.component';
import ForceGraph, { GraphData } from 'force-graph';
import { LoaderService } from '../../services/loader.service';
import { environment } from '../../../environments/environment.development';
interface NodeData extends d3.SimulationNodeDatum {
  id: string;
  IpAddress: string;
  type: string;
  label: string;
  icon: string;
  color: string;
  count?: number;
}

interface NodeObject {
  id?: string | number;
  IpAddress?: string;
  description?: string;
  label?: string;
  nodeType?: string;
  img?: any;
  childLinks?: any;
  type?: string;
  expanded?: boolean;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

interface LinkData extends d3.SimulationLinkDatum<NodeData> {
  source: string | NodeData;
  target: string | NodeData;
}

interface PanelContent {
  title: string;
  details?: { label: string; value: any }[]; // For KEV, CWE, etc.
  groupedDetails?: { [key: string]: { label: string; value: string }[] }; // For subnet grouping
}

@Component({
  selector: 'app-attack-path',
  templateUrl: './attack-path.component.html',
  styleUrls: ['./attack-path.component.scss'],
  encapsulation: ViewEncapsulation.None, // Add this line
})
export class AttackPathComponent implements OnInit {
  @ViewChild('chart', { static: false }) private chartContainer!: ElementRef;
  imageCache: { [key: string]: HTMLImageElement } = {};
  public subnetIpCIDR = environment.subnet;
  public sourceIP: string = '';
  public destinationIP: string = '';
  public loading: boolean = false;
  public selectedIp: string | null = null;
  public isSidebarOpen: boolean = true;
  panelContent: PanelContent = {
    title: 'Subnet Details',
    details: [],
    groupedDetails: {},
  };
  public currentIP: string | null = null;
  public showIPGraph: boolean = false; // Default or dynamically updated value
  currentView: 'compromisability' | 'attackKnowledgeGraph' | 'attackPathAnalysis' = 'compromisability';

  private svg!: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private g!: d3.Selection<SVGGElement, unknown, null, undefined>;
  private nodes: NodeData[] = [];
  private links: LinkData[] = [];
  public centralNode: NodeData | null = null;

  private zoneId: number = 1;
  private scannerId: number = 1;
  private _subscriptions: Subscription[] = [];

  isFocused: boolean = false;
  isHovered: boolean = false;
  

  showSidebar: boolean = false;
  selectedNode: any;
  selectedData: any;
  inputIp: string = '10.0.20.47';
  searchIp: string = '10.0.20.47';
  graphData: any = [];
  sidebarDetails: any;
  chartData = {
    labels: [
      'MTTR',
      'CPM Risk Score',
      'Compromisibility Probability Score',
      'MTTC Days',
      'Compromisibility Probability Percentage',
    ],
    datasets: [
      {
        label: 'Scores',
        backgroundColor: '#42A5F5',
        borderColor: '#1E88E5',
        data: [13.3, 5, 0.4574, 0.7328, 45.74],
      },
    ],
  };
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    private dialogService: DialogService,
    private loaderService: LoaderService
  ) {}

  ngOnInit(): void {
    this.currentIP = this.subnetIpCIDR;
    const zoneScannerSub = this.commonService.currentZone.subscribe(
      (zoneId) => {
        this.zoneId = zoneId;
        this.scannerId = Number(this.commonService.currentScanner);
      }
    );
    this._subscriptions.push(zoneScannerSub);
    this.generateGraph(); 

    this.getOrgScores();
  }

  public toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  public generateGraph(): void {
    this.currentView = 'compromisability';
    this.loaderService.show();
    this.selectedIp = null;
    const requestBody = {
      subnetIpCIDR: this.subnetIpCIDR,
      sourceIP: '',
      destinationIP: '',
    };
    this.loading = true;
    this.fetchSubnetGraphData(requestBody);
  }

  public showIpDetails(): void {
    this.currentView = 'attackKnowledgeGraph';
  }

  public showAttackPathAnalysis(): void {
    this.currentView = 'attackPathAnalysis';
  }

  public generatePathGraph(): void {
    if (!this.sourceIP || !this.destinationIP) {
      return;
    }
    const requestBody = {
      subnetIpCIDR: this.subnetIpCIDR,
      sourceIP: this.sourceIP,
      destinationIP: this.destinationIP,
    };
    this.loading = true;
    this.fetchSubnetGraphData(requestBody);
  }

  private fetchSubnetGraphData(requestBody: {
    subnetIpCIDR: string;
    sourceIP?: string;
    destinationIP?: string;
  }): void {
    this.commonService.commonApiMethod('netUrl', 'POST', 'networkTopology', {}, requestBody)
      .subscribe(
        (response) => {
          try {
            const result = response.result;
            if (!result) {
              throw new Error('Response is missing "result" field.');
            }
            this.graphData = response.result;
            this.createForceGraph({
              nodes: this.graphData.nodes,
              links: this.graphData.links,
            });
            this.showSidebar = false;
            this.loaderService.hide();
          } catch (error) {
            if (error instanceof Error) {
            } else {
            }
            this.loading = false;
            this.loaderService.hide();
          }
        },
        (error) => {
          this.loading = false;
          this.loaderService.hide();
        }
      );
  }

  createForceGraph(graphData: GraphData) {
    const myGraph = ForceGraph();
    const graphElement = document.getElementById('graph') as HTMLElement;
      myGraph(graphElement)
      .width(graphElement.offsetWidth)
      .height(graphElement.offsetHeight) 
      .nodeRelSize(5)
      .linkColor(() => '#2d68b55e')
      .nodeAutoColorBy('id')
      .nodeLabel('label')
      .linkDirectionalArrowLength(4)
      .linkDirectionalParticles(1)
      .linkDirectionalArrowColor(() => '#00bfffcb')
      .graphData(graphData)
      .nodeCanvasObject((node: NodeObject, ctx, globalScale) => {
        const size = 8;
        const iconSize =3;

        ctx.shadowColor = '';
        ctx.shadowBlur = 6;

        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size / 2, 0, 2 * Math.PI, false);
        ctx.fillStyle = '#23232f';
        ctx.fill();

        ctx.shadowBlur = 0;

        const img = node.img ? node.img : this.getImage(node);
        ctx.drawImage(
          img,
          node.x! - iconSize / 2,
          node.y! - iconSize / 2,
          iconSize,
          iconSize
        );

        ctx.font = `${8 / globalScale}px Arial`;
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(node.id as string, node.x!, node.y! + size / 2 + 4);
      })
      .onNodeClick((node: NodeObject) => {
        if (!node.expanded) {
          if (node.type) {
            const requestBody = {
              zoneId: this.zoneId,
              scannerId: this.scannerId,
              hostip: node.IpAddress,
            };
            this.showSidebar = true;
            this.commonService
              .commonHttpMethod('GET', 'TotalIPCounts', false, requestBody)
              .subscribe((data: any) => {
                const childNodes = this.mapApiResponseToNodes(node.id, data);
                const childLinks = this.mapApiResponseToLinks(data, node.id);
                const updatedGraphData = {
                  nodes: [...graphData.nodes, ...childNodes],
                  links: [...graphData.links, ...childLinks],
                };
                node.expanded = true;
                myGraph.graphData(updatedGraphData);
                myGraph.centerAt(node.x, node.y, 100);
                myGraph.zoom(3, 200);
                this.updateSidebar(node, data);
              });
          } else this.openListingPopup(node['IpAddress'], node['nodeType']);
        } else {
          this.showSidebar = false;
          node.expanded = false;
          this.createForceGraph(this.graphData);
        }
      });
      if (graphElement) {
        const resizeObserver = new ResizeObserver(() => {
          myGraph.width(graphElement.offsetWidth).height(graphElement.offsetHeight);
        });
        resizeObserver.observe(graphElement);
      }

      window.addEventListener('resize', () => {
        myGraph.width(graphElement.offsetWidth).height(graphElement.offsetHeight);
      });
    myGraph.zoom(3.5, 200);
    this.loaderService.hide();
  }

  mapApiResponseToNodes(ip: any, data: any): any[] {
    const nodes = [];
    nodes.push({
      id: `KEV Count : ${data.kevCount[0]?.Count}`,
      IpAddress: ip,
      label: `KEV Count : ${data.kevCount[0]?.Count}`,
      color: 'red',
      nodeType: 'KEV',
      img: this.getIcon('bug-icon'),
    });
    nodes.push({
      id: `Exploit Code Count: ${data.exploitDbMapVUlCount[0]?.Count}`,
      IpAddress: ip,
      label: `Exploit Code Count: ${data.exploitDbMapVUlCount[0]?.Count}`,
      color: 'green',
      nodeType: 'ExploitDB',
      img: this.getIcon('exploit-db-vul'),
    });
    nodes.push({
      id: `CWE Count: ${data.cweCount[0]?.Count}`,
      IpAddress: ip,
      label: `CWE Count: ${data.cweCount[0]?.Count}`,
      color: 'yellow',
      nodeType: 'CWE',
      img: this.getIcon('iot_white'),
    });
    nodes.push({
      id: `EPSS Count: ${data.epssCount[0]?.Count}`,
      IpAddress: ip,
      label: `EPSS Count: ${data.epssCount[0]?.Count}`,
      color: 'purple',
      nodeType: 'EPSS',
      img: this.getIcon('device_hub_white'),
    });
    nodes.push({
      id: `Patch Net Count: ${data.patchNetCount[0]?.Count}`,
      IpAddress: ip,
      label: `Patch Net Count: ${data.patchNetCount[0]?.Count}`,
      color: 'orange',
      nodeType: 'Patch',
    });
    nodes.push({
      id: `Ransomware Net Count: ${data.ransomwareNetCount[0]?.netRansomwareDetections}`,
      IpAddress: ip,
      label: `Ransomware Net Count: ${data.ransomwareNetCount[0]?.netRansomwareDetections}`,
      color: 'pink',
      nodeType: 'Ransomware',
    });

    return nodes;
  }

  mapApiResponseToLinks(data: any, parentId: any): any[] {
    const links = [];

    links.push({
      source: parentId,
      target: `KEV Count : ${data.kevCount[0]?.Count}`,
    });
    links.push({
      source: parentId,
      target: `Exploit Code Count: ${data.exploitDbMapVUlCount[0]?.Count}`,
    });
    links.push({
      source: parentId,
      target: `CWE Count: ${data.cweCount[0]?.Count}`,
    });
    links.push({
      source: parentId,
      target: `EPSS Count: ${data.epssCount[0]?.Count}`,
    });
    links.push({
      source: parentId,
      target: `Patch Net Count: ${data.patchNetCount[0]?.Count}`,
    });
    links.push({
      source: parentId,
      target: `Ransomware Net Count: ${data.ransomwareNetCount[0]?.netRansomwareDetections}`,
    });

    return links;
  }

  getIcon(type: string): HTMLImageElement {
    if (!this.imageCache[type]) {
      const img = new Image();
      img.src = `./assets/icons/${type}.svg`;
      this.imageCache[type] = img;
    }
    return this.imageCache[type];
  }

  getImage(node: NodeObject): HTMLImageElement {
    const key = `node-${node.type || 'default'}`;
    if (!this.imageCache[key]) {
      const img = new Image();
      if (node.type === 'HOST') {
        img.src = './assets/icons/computer_white.svg';
      } else if (node.type === 'SWITCH') {
        img.src = './assets/icons/dns.svg';
      } else if (node.type === 'ROUTER') {
        img.src = './assets/icons/wifi_white.svg';
      } else {
        img.src = './assets/icons/computer_white.svg';
      }
      this.imageCache[key] = img;
    }
    return this.imageCache[key];
  }

  updateSidebar(node: NodeObject, data: any) {
    this.selectedNode = node;
    this.selectedData = data;
    this.showSidebar = true;
  }

  private parseCountsResponse(response: any, parentId: string): NodeData[] {
    const counts = [
      { key: 'kevCount', label: 'KEV', color: 'orange', icon: '\uf52b' },
      { key: 'epssCount', label: 'EPSS', color: 'blue', icon: '\uf1c0' },
      { key: 'patchNetCount', label: 'Patch', color: 'green', icon: '\uf542' },
      { key: 'cweCount', label: 'CWE', color: 'purple', icon: '\uf121' },
      {
        key: 'exploitDbMapVUlCount',
        label: 'ExploitDB',
        color: 'yellow',
        icon: '\uf0ac',
      },
      {
        key: 'ransomwareNetCount',
        label: 'Ransomware',
        color: 'pink',
        icon: '\uf023',
      },
    ];

    return counts.map((count) => {
      const nodeCount = response[count.key]?.[0]?.Count || 0;
      return {
        id: `${parentId}_${count.label}`,
        IpAddress: this.centralNode?.IpAddress || 'N/A',
        label: `${count.label}: ${nodeCount}`,
        count: nodeCount,
        icon: count.icon,
        color: count.color,
        type: count.label,
      };
    });
  }

  openListingPopup(ipAddress: any, nodeType: any): void {
    if (!ipAddress || ipAddress === 'N/A') {
      return;
    }

    // Prepare the data to pass to the listing component
    const dialogData = {
      ipAddress,
      nodeType,
      zoneId: this.zoneId,
      scannerId: this.scannerId,
    };

    // Open the dialog with the appropriate data
    this.dialogService.open(AttackPathListingComponent, {
      header: `${nodeType} Details for IP: ${ipAddress}`,
      width: '80%',
      data: dialogData,
    });
  }

  getOrgScores() {
    this.commonService
      .commonHttpMethod('GET', 'orgScores', false, {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe((res: any) => {
        this.sidebarDetails = res.payload[0];
      });
  }

  closeSidebar() {
    this.showSidebar = false;
  }

  private handleNodeClick(node: NodeData): void {
    if (
      ['CWE', 'Patch', 'Ransomware', 'KEV', 'EPSS', 'ExploitDB'].includes(
        node.type
      )
    ) {
      this.openListingPopup(
        this.centralNode?.IpAddress || node.IpAddress,
        node.type
      );
      return;
    }

    if (this.centralNode && this.centralNode.id === node.id) {
      this.collapseNode();
      this.centralNode = null;
      return;
    }

    if (this.centralNode) {
      this.nodes = this.nodes.filter((n) => n !== this.centralNode);
      this.links = this.links.filter(
        (l) =>
          l.source !== this.centralNode!.id && l.target !== this.centralNode!.id
      );
      this.centralNode = null;
    }

    this.centralNode = node;
    this.loading = true;

    const requestBody = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      hostip: node.IpAddress,
    };

    this.commonService
      .commonHttpMethod('GET', 'TotalIPCounts', false, requestBody)
      .subscribe(
        (response: any) => {
          const countNodes = this.parseCountsResponse(response, node.id);
          this.nodes = [
            ...this.nodes.filter((n) => n.id !== this.centralNode!.id),
            this.centralNode!,
            ...countNodes,
          ];
          this.links = [
            ...this.links.filter(
              (l) => l.source !== node.id && l.target !== node.id
            ),
            ...countNodes.map((child) => ({
              source: node.id,
              target: child.id,
            })),
          ];
          this.updateVisualization();
          this.updateSidebarDetails(countNodes);
          this.loading = false;
        },
        (error) => {
          this.loading = false;
        }
      );
  }

  private collapseNode(): void {
    if (!this.centralNode) return;

    this.fetchSubnetGraphData({
      subnetIpCIDR: this.subnetIpCIDR,
      sourceIP: '',
      destinationIP: '',
    });
    this.centralNode = null;
    this.updateSidebarDetails(this.nodes);
  }

  private updateVisualization(): void {
    try {
      const element = this.chartContainer.nativeElement;
      const width = element.offsetWidth;
      const height = element.offsetHeight;

      if (!this.svg) {
        this.svg = d3
          .select(element)
          .append('svg')
          .attr('width', width)
          .attr('height', height)
          .call(
            d3
              .zoom<SVGSVGElement, unknown>()
              .scaleExtent([0.3, 2]) // Allow zoom between 30% and 200%
              .on('zoom', (event) => {
                this.g?.attr('transform', event.transform);
              })
          );
      }

      if (!this.g) {
        this.g = this.svg.append('g').attr('transform', 'translate(0,0)');
      }

      // Reset zoom and pan state BEFORE rendering the graph
      this.svg.call(
        d3.zoom<SVGSVGElement, unknown>().transform,
        d3.zoomIdentity.scale(0.5) // Reset to default zoom state
      );

      this.g.selectAll('*').remove(); // Clear previous graph elements

      const tooltip = d3
        .select('body')
        .append('div')
        .attr('class', 'tooltip')
        .style('position', 'absolute')
        .style('background', '#333')
        .style('color', '#fff')
        .style('padding', '5px 10px')
        .style('border-radius', '4px')
        .style('display', 'none');

      const link = this.g
        .append('g')
        .attr('class', 'links')
        .selectAll('line')
        .data(this.links)
        .enter()
        .append('line')
        .attr('stroke', 'var(--node-link)')
        .attr('stroke-width', 1);

      const node = this.g
        .append('g')
        .attr('class', 'nodes')
        .selectAll('g')
        .data(this.nodes)
        .enter()
        .append('g')
        .attr('class', 'node')
        .style('cursor', 'pointer') // Add pointer cursor for interactivity
        .on('mouseover', (event, d: NodeData) => {
          d3.select(event.currentTarget)
            .select('circle')
            .attr('stroke', 'gold')
            .attr('stroke-width', 4);

          const tooltipText =
            d.type === 'IP'
              ? `Click to view details for IP: ${d.IpAddress}`
              : `Click to view details`;

          tooltip
            .style('display', 'block')
            .html(tooltipText)
            .style('left', `${event.pageX + 10}px`)
            .style('top', `${event.pageY}px`);
        })
        .on('mouseout', (event, d: NodeData) => {
          d3.select(event.currentTarget)
            .select('circle')
            .attr('stroke', 'white')
            .attr('stroke-width', 2);
          tooltip.style('display', 'none');
        })
        .on('click', (event, d) => this.handleNodeClick(d));

      // Add drag behavior to nodes
      const dragHandler = d3
        .drag<SVGCircleElement, NodeData>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        });

      node
        .append('circle')
        .attr('r', (d) => (d === this.centralNode ? 40 : 20)) // Highlight central node with larger radius
        .attr('fill', (d) => d.color)
        .attr('stroke', (d) =>
          d === this.centralNode ? 'gold' : 'var(--node-border)'
        ) // Glow effect for central node
        .attr('stroke-width', (d) => (d === this.centralNode ? 5 : 2))
        .call(dragHandler); // Apply drag behavior

      node
        .append('text')
        .attr('dy', '.35em')
        .attr('text-anchor', 'middle')
        .attr('font-family', 'FontAwesome')
        .attr('font-size', '16px')
        .attr('fill', 'var(--node-label)')
        .text((d) => d.icon);

      node
        .append('text')
        .attr('dy', 30)
        .attr('text-anchor', 'middle')
        .attr('font-size', '12px')
        .attr('fill', 'var(--node-label)')
        .text((d) => d.label);

      // Add clustering force by device type
      const clusterForce = d3.forceManyBody().strength(-200).distanceMax(200);

      const simulation = d3
        .forceSimulation<NodeData>(this.nodes)
        .force(
          'link',
          d3
            .forceLink<NodeData, LinkData>(this.links)
            .id((d) => d.id)
            .distance(200)
        )
        .force('charge', d3.forceManyBody().strength(-1000))
        .force('center', d3.forceCenter(width / 2, height / 2)) // Center the simulation
        .force('cluster', clusterForce) // Add cluster force
        .on('tick', () => {
          link
            .attr('x1', (d: any) => d.source.x)
            .attr('y1', (d: any) => d.source.y)
            .attr('x2', (d: any) => d.target.x)
            .attr('y2', (d: any) => d.target.y);

          node.attr(
            'transform',
            (d: any) => `translate(${d.x ?? 0},${d.y ?? 0})`
          );
        });

      simulation.on('end', () => {
        const bounds = this.g.node()?.getBBox();
        if (bounds) {
          const graphWidth = bounds.width;
          const graphHeight = bounds.height;

          const padding = 50; // Add padding around the graph
          const scale = Math.min(
            (width - padding) / graphWidth,
            (height - padding) / graphHeight,
            1 // Max zoom level
          );

          const translate = [
            (width - graphWidth * scale) / 2 - bounds.x * scale,
            (height - graphHeight * scale) / 2 - bounds.y * scale,
          ];

          this.svg
            .transition()
            .duration(1000)
            .call(
              d3.zoom<SVGSVGElement, unknown>().transform,
              d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
            );
        }
      });

      // Trigger the end event manually to apply centering before simulation ends
      simulation.alpha(1).restart();
    } catch (error) {
      this.loading = false;
    }
  }

  public getGroupedDetails(type: string): { label: string; value: any }[] {
    return this.panelContent.groupedDetails?.[type] || [];
  }

  public getGroupedKeys(): string[] {
    return this.panelContent.groupedDetails
      ? Object.keys(this.panelContent.groupedDetails)
      : [];
  }

  private updateSidebarDetails(data: NodeData[]): void {
    if (this.centralNode) {
      // Show counts for the selected IP
      this.panelContent = {
        title: `Details for IP: ${this.centralNode.IpAddress}`,
        details: data
          .filter((node) => node.count !== undefined) // Only include nodes with counts
          .map((node) => ({
            label: node.type, // KEV, CWE, etc.
            value: node.count || 0, // Default to 0 if count is undefined
          })),
        groupedDetails: {}, // Clear grouped details when showing counts
      };
    } else {
      // Show grouped IPs for the subnet
      const groupedDetails: {
        [key: string]: { label: string; value: string }[];
      } = {};

      data.forEach((node) => {
        if (!groupedDetails[node.type]) {
          groupedDetails[node.type] = [];
        }
        groupedDetails[node.type].push({
          label: node.type, // HOST, ROUTER, etc.
          value: node.IpAddress,
        });
      });

      this.panelContent = {
        title: `Subnet Details for IP: ${this.currentIP || 'N/A'}`,
        details: [], // Clear flat list when showing grouped IPs
        groupedDetails,
      };
    }
  }

  private getIconForType(type: string): string {
    switch (type) {
      case 'SWITCH':
        return '\uf6ff';
      case 'ROUTER':
        return '\uf1eb';
      case 'HOST':
        return '\uf109';
      default:
        return '\uf233';
    }
  }

  private getColorForType(type: string): string {
    switch (type) {
      case 'SWITCH':
        return 'steelblue';
      case 'ROUTER':
        return 'magenta';
      case 'HOST':
        return 'red';
      default:
        return 'grey';
    }
  }

  loadIPGraph() {
    this.searchIp = this.inputIp;
  }
  
}