
import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as d3 from 'd3';
import ForceGraph, { GraphData } from 'force-graph';
import { CommonService } from '../../services/common.service';
import { MessageService } from 'primeng/api';

interface NodeData extends d3.SimulationNodeDatum {
  id: string;
  IpAddress: string;
  type: string;
  label: string;
  icon: string;
  color: string;
}

interface LinkData extends d3.SimulationLinkDatum<NodeData> {
  source: string | NodeData;
  target: string | NodeData;
}
interface CustomNode extends NodeObject {
  IpAddress?: string;
  __boxData?: {
    x: number;
    y: number;
    width: number;
    height: number;
    ipAddress:any;
  };
  x?: number;
  y?: number;
  img?: HTMLImageElement;
  type?: string;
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

@Component({
  selector: 'app-attack-ip',
  templateUrl: './attack-ip.component.html',
  styleUrls: ['./attack-ip.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AttackIpComponent implements OnInit {
  @ViewChild('chart', { static: false }) private chartContainer!: ElementRef;
  @ViewChild('chart', { static: true }) chartRef!: ElementRef;

  public sourceIP: string = '10.0.20.47';
  public destinationIP: string = '8.8.8.8';
  public loading: boolean = false;
  private filteredDataforMapping: any;
  private graphInstance: any;
  private svg!: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private g!: d3.Selection<SVGGElement, unknown, null, undefined>;
  private nodes: NodeData[] = [];
  private MappedIPCS: any = [];
  private links: LinkData[] = [];
  private destinationGraphNodeIP: string = '';
  private imageCache: { [key: string]: HTMLImageElement } = {};
  public sourceIpData: any = null;  // Holds Source IP details for left sidebar


  hops:any;
  data: any;
  entryPointNodeIP: any;

  selectedNodeIndex: number = -1;
  zoomedIn: boolean = false;
  promptVisible: boolean = false;


  entryPointIcon = new Image();
  targetSystemIcon = new Image();

  isFocused1 = false;
  isFocused2 = false;
  isHovered1 = false;
  isHovered2 = false;

  fullScreenCodeVisible = false;
 selectedCodeSnippet: string = '';


  

  constructor(private http: HttpClient, private commonService: CommonService, private messageService: MessageService) {}

  ngOnInit(): void {

    window.addEventListener('keydown', this.handleKeydown.bind(this));

    this.entryPointIcon.src = './assets/icons/unlock-solid.svg';
    this.targetSystemIcon.src = './assets/icons/triangle-exclamation-solid.svg';

    this.generatePathGraph();
    this.fetchSourceIpDetails();
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.graphInstance.zoomToFit(800, 150); // Reset zoom
      }
    });
    
    
    
  }


  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.data = null;              
      this.promptVisible = false;   
      this.zoomedIn = false;         
      return;
    }
  
    if (!this.zoomedIn || this.selectedNodeIndex === -1) return;
  
    const nodes = this.graphInstance.graphData().nodes;
  
    if (event.key === 'ArrowRight') {
      const nextIndex = (this.selectedNodeIndex + 1) % nodes.length;
      this.navigateToNode(nextIndex);
    } else if (event.key === 'ArrowLeft') {
      const prevIndex = (this.selectedNodeIndex - 1 + nodes.length) % nodes.length;
      this.navigateToNode(prevIndex);
    }
  }

  goToNextNode(): void {
    const nodes = this.graphInstance.graphData().nodes;
    const nextIndex = (this.selectedNodeIndex + 1) % nodes.length;
    this.navigateToNode(nextIndex);
  }
  
  goToPreviousNode(): void {
    const nodes = this.graphInstance.graphData().nodes;
    const prevIndex = (this.selectedNodeIndex - 1 + nodes.length) % nodes.length;
    this.navigateToNode(prevIndex);
  }
  
  
  navigateToNode(index: number): void {
    const nodes = this.graphInstance.graphData().nodes;
    const node = nodes[index];
  
    const requestBody = {
      hostip: node.IpAddress,
      zoneId: 1,
      scannerId: 1,
      pageNumber: 1,
      pageSize: 20,
    };
  
    this.commonService
      .commonApiMethod('assetUrl',  'GET', 'attackDefendList', requestBody)
      .subscribe((data: any) => {
        if (data?.payload?.length) {
          this.data = data.payload[0];
        } else {
          this.data = {
            IpAddress: node.IpAddress,
            message: 'No TTP details found for this IP.',
          };
        }
  
        if (typeof node.fx === 'number' && typeof node.fy === 'number') {
          this.graphInstance.centerAt(node.fx, node.fy, 1000);
          this.graphInstance.zoom(5, 1000);
          this.selectedNodeIndex = index;
        }
      });
  }
  
  

  fetchSourceIpDetails() {
    if (!this.sourceIP) return;

    const requestBody = {
      hostip: this.sourceIP,  // Fetch details for source IP
      zoneId: 1,
      scannerId: 1,
      pageNumber: 1,
      pageSize: 20,
    };
  
    this.commonService
      .commonApiMethod('assetUrl',  'GET', 'attackDefendList', requestBody)
      .subscribe((data: any) => {
        this.sourceIpData = data.payload[0];  // Store source IP data
      });
  }
  

  public generatePathGraph(): void {
    this.data=null;
    if (!this.sourceIP || !this.destinationIP) {
      this.messageService.add({
        key: 'graph',
        severity: 'warn',
        summary: 'Missing Input',
        detail: 'Both Source IP and Destination IP must be provided.',
      });
      return;
    }


    const requestBody = {
      subnetIpCIDR: '10.20.40.10/24',
      sourceIP: this.sourceIP,
      destinationIP: this.destinationIP,
    };

    this.loading = true;
    this.commonService.commonApiMethod('netUrl', 'POST', 'networkTopology', {}, requestBody)
      .subscribe(
        (response) => {
          try {                 
            this.hops = response?.result.hops ?? 'N/A';
            const destination = response.result.destination;
            const destinationFirstNode = destination.nodes?.[0];
            this.destinationGraphNodeIP = destinationFirstNode?.IpAddress;
            const source = response.result.source;
            const mergedNodes = [...destination.nodes.reverse()];
            const traceroutingIP = response.result.traceroutingIP;
   
            source.nodes.forEach((node: any) => {
              if (
                !mergedNodes.some((n: any) => n.id === node.id) &&
                node.id !== traceroutingIP
              ) {
                mergedNodes.push(node);
              }
            });
            const filteredNodes = mergedNodes.filter(
              (node: any) => node.id !== traceroutingIP
            );
            this.entryPointNodeIP = filteredNodes?.[0]?.IpAddress;

            this.filteredDataforMapping = mergedNodes.filter(
              (node: any) => node.id !== traceroutingIP
            );
            const filteredLinks = destination.links.filter(
              (link: any) =>
                link.source !== traceroutingIP && link.target !== traceroutingIP
            );

            if (destination && destination.nodes && destination.links) {
              this.nodes = destination.nodes.map((node: any) => ({
                id: node.id,
                IpAddress: node.IpAddress || 'N/A',
                type: node.type,
                label: `${node.type}: ${node.IpAddress || 'N/A'}`,
                color: this.getColorForType(node.type),
                icon: this.getIconForType(node.type),
              }));

              this.links = destination.links;
              this.createGraph({
                nodes: filteredNodes,

                links: [
                  ...filteredLinks.map((link: any) => ({
                    source: link.target,
                    target: link.source,
                  })),
                  ...source.links.filter(
                    (link: any) =>
                      link.source !== traceroutingIP &&
                      link.target !== traceroutingIP
                  ),
                ],
              });
              this.fetchCompromisibilityData();
              this.fetchExploitData(); // Will be replaced with real API later
              this.fetchSourceIpDetails();

              // this.updateVisualization();
            } else {
              this.messageService.add({
                key: 'graph',
                severity: 'info',
                summary: 'No Data',
                detail: 'No path topology found for the given IPs.',
              });
            }
            this.loading = false;
          } catch (error) {
            this.messageService.add({
              key: 'graph',
              severity: 'error',
              summary: 'Processing Error',
              detail: 'An error occurred while processing the response.',
            });  
            this.loading = false;
          }
        },
        (error) => {
          this.messageService.add({
            key: 'graph',
            severity: 'error',
            summary: 'API Error',
            detail: 'Error fetching graph data.',
          });  
          this.loading = false;
        }
      );
  }

  fetchCompromisibilityData() {
    Object.entries(this.filteredDataforMapping).forEach(
      ([index, node]: [any, any]) => {
        const requestBody = {
          hostip: node.IpAddress,
          zoneId: 1,
          scannerId: 1,
          pageNumber: 1,
          pageSize: 20,
        };

        this.commonService
          .commonApiMethod('assetUrl',  'GET', 'attackDefendList', requestBody)
          .subscribe((res: any) => {
            const data = res?.payload;
            if (data) {
              this.MappedIPCS[index] = {
                IpAddress: node.IpAddress,
                compromisibilityProbabilityPercentage:
                  data[0]?.compromisibilityProbabilityPercentage || null,
                compromisibilityProbabilityScore:
                  data[0]?.compromisibilityProbabilityScore || null,
                MTTCDays: data[0]?.MTTCDays || null,
                exploitCount: null,
                exploitableCode: null,
              };
            }
          });
      }
    );
  }

  createGraph(graphData: GraphData) {
      const myGraph = ForceGraph();
      this.graphInstance = myGraph;
      myGraph.enableZoomInteraction(true);
      myGraph.enablePanInteraction(true);

      const container = document.getElementById('graph-container') as HTMLElement;
      const width = container.offsetWidth;
      const height = container.offsetHeight;
      const spacing = width / graphData.nodes.length;

      graphData.nodes.forEach((node, i) => {
        node.fx = spacing * i + spacing / 2;
        node.fy = 175;
      });

      myGraph(container)
        .width(width)
        .height(height)
        .nodeRelSize(5)
        .linkColor(() => '#33333e')
        .linkDirectionalParticles(1)
        .nodeAutoColorBy('IPAddress')
        .nodeLabel('label')
        .onNodeClick((node: any) => {
          const requestBody = {
            hostip: node.IpAddress,
            zoneId: 1,
            scannerId: 1,
            pageNumber: 1,
            pageSize: 20,
          };

          const nodes = this.graphInstance.graphData().nodes;
          const index = nodes.findIndex((n: any) => n.IpAddress === node.IpAddress);

          this.commonService
            .commonApiMethod('assetUrl', 'GET', 'attackDefendList', requestBody)
            .subscribe((data: any) => {
              if (!data.payload || !data.payload[0]) {
                this.data = {
                  IpAddress: node.IpAddress,
                  message: `No TTP details found for IP: ${node.IpAddress}`,
                };
              } else {
                this.data = data.payload[0];
              }

              this.selectedNodeIndex = index;
              this.zoomedIn = true;
              this.promptVisible = true;
            });
        })
        .nodeCanvasObject((node: any, ctx, globalScale) => {
          const size = 20;
          const padding = 1;
          const imgX = node.fx - size / 2;
          const imgY = node.fy - size / 2;

          const mappedData = this.MappedIPCS.find(
            (entry: any) => entry?.IpAddress === node?.IpAddress
          );
          const percentage = mappedData?.compromisibilityProbabilityPercentage || 0;
          const nodeColor = this.getColorByCompromisability(percentage);
          const image = node.img || this.getImage(node);

          ctx.drawImage(image, imgX, imgY, size, size);

          // if (mappedData?.exploitCount > 0) {
          //   ctx.fillStyle = 'gold';
          //   ctx.beginPath();
          //   ctx.arc(imgX + size - 5, imgY - 5, 4, 0, 2 * Math.PI);
          //   ctx.fill();
          // }

          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = nodeColor;
          ctx.fillRect(imgX, imgY, size, size);
          ctx.globalCompositeOperation = 'source-over';

          const ipFontSize = Math.max(7 / globalScale, 6);
          ctx.font = `${ipFontSize}px Arial`;
          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          ctx.fillText(node.IpAddress ?? 'Unknown', imgX + size / 2, imgY + size + ipFontSize + padding);

          // Entry Point Icon
          if (node.IpAddress === this.entryPointNodeIP && this.entryPointIcon.complete) {
            const iconSize = 8;
            ctx.drawImage(this.entryPointIcon, imgX + size / 2 - iconSize / 2, imgY - 12, iconSize, iconSize);
            ctx.fillStyle = '#ff4136';
            ctx.fillText('Entry Point', imgX + size / 2, imgY - 16);
          }

          // Target System Icon
          if (node.IpAddress === this.sourceIP && this.targetSystemIcon.complete) {
            const iconSize = 8;
            ctx.drawImage(this.targetSystemIcon, imgX + size / 2 - iconSize / 2, imgY - 12, iconSize, iconSize);
            ctx.fillStyle = '#ffe600';
            ctx.fillText('Target System', imgX + size / 2, imgY - 16);
          }

          // MTTD Box
          if (mappedData?.compromisibilityProbabilityPercentage) {
            const mttc = mappedData?.MTTCDays ?? 'N/A';
            const mttcDays = parseFloat(mttc);
            const mttcHours = !isNaN(mttcDays) ? (mttcDays * 24).toFixed(2) : 'N/A';
            const boxFontSize = Math.max(4 / globalScale, 3);
            const boxWidth = 60;
            const lineHeight = boxFontSize + 1;
            const boxHeight = 16 + 2 * (lineHeight + 3);
            const boxX = imgX + size / 2 - boxWidth / 2;
            const boxY = imgY + size + 18;

            node.__boxData = {
              x: boxX,
              y: boxY,
              width: boxWidth,
              height: boxHeight,
              ipAddress: node.IpAddress,
            };
          }
        });

      window.addEventListener('resize', () => {
        const newWidth = container.offsetWidth;
        const newHeight = container.offsetHeight;
        this.graphInstance.width(newWidth).height(newHeight);
      });

      // Remove default forces to keep nodes fixed
      myGraph.d3Force('charge', null);
      myGraph.d3Force('x', null);
      myGraph.d3Force('y', null);
      myGraph.graphData(graphData);

      // Fit entire graph within container
      setTimeout(() => {
        myGraph.zoomToFit(1000, 50); // duration 1000ms, 50px padding
      }, 1000);
  }

  private alignNodesHorizontally(nodes: any[]) {
    const nodeSpacing = 150; // Adjust this for wider/narrower gaps
    let startX = 50; // Where the first node starts
    let fixedY = 175; // Keep Y constant for a straight line
  
    nodes.forEach((node, index) => {
      node.x = startX + index * nodeSpacing; // Evenly space nodes horizontally
      node.y = fixedY; // Keep Y fixed
    });
  }

  // fetchExploitData() {
  //   Object.entries(this.filteredDataforMapping).forEach(
  //     ([index, node]: [any, any]) => {
  //       const ip = node.IpAddress;
  
  //       // 🔹 Placeholder logic – replace this with real API call later
  //       const mockResponse = {
  //         exploitCount: Math.floor(Math.random() * 5), // random count
  //         exploitableCode: 'strcpy(buffer, input)',
  //       };
  
  //       if (!this.MappedIPCS[index]) {
  //         this.MappedIPCS[index] = { IpAddress: ip };
  //       }
  
  //       this.MappedIPCS[index].exploitCount = mockResponse.exploitCount;
  //       this.MappedIPCS[index].exploitableCode = mockResponse.exploitableCode;
  //     }
  //   );
  // }

  fetchExploitData() {
    Object.entries(this.filteredDataforMapping).forEach(
      ([index, node]: [any, any]) => {
        const requestBody = {
          hostip: node.IpAddress,
          zoneId: 1,
          scannerId: 1,
          pageNumber: 1,
          pageSize: 100,
        };
  
        this.commonService
          .commonHttpMethod('GET', 'hostExploitDbList', false, requestBody)
          .subscribe((res: any) => {
            const payload = res?.payload;
            const exploitCount = payload?.length || 0;
            const exploitableCodeList = payload?.map((p: any) => p.exploitProgramCode).filter(Boolean) || [];
  
            if (!this.MappedIPCS[index]) {
              this.MappedIPCS[index] = { IpAddress: node.IpAddress };
            }
  
            this.MappedIPCS[index].exploitCount = exploitCount;
            this.MappedIPCS[index].exploitableCodeList = exploitableCodeList;

            if (node.IpAddress === this.sourceIP && this.sourceIpData) {
              this.sourceIpData.exploitCount = exploitCount;
              this.sourceIpData.exploitableCodeList = exploitableCodeList;
            }

           if (node.IpAddress === this.destinationIP && this.data) {
             this.data.exploitCount = exploitCount;
             this.data.exploitableCodeList = exploitableCodeList;
          }

          });
      }
    );
  }
  
  
  
  

getImage(node: NodeObject): HTMLImageElement {
    const type = node.type ?? 'default';
    if (this.imageCache[type]) return this.imageCache[type];

    const img = new Image();
    switch (type) {
      case 'HOST':
        img.src = './assets/icons/computer_white.svg';
        break;
      case 'SWITCH':
        img.src = './assets/icons/dns.svg';
        break;
      case 'ROUTER':
        img.src = './assets/icons/wifi_white.svg';
        break;
      default:
        img.src = './assets/icons/computer_white.svg';
    }

    this.imageCache[type] = img;
    return img;
  }

  private updateVisualization(): void {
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
            .scaleExtent([0.3, 2])
            .on('zoom', (event) => {
              this.g?.attr('transform', event.transform);
            })
        );
    }

    if (!this.g) {
      this.g = this.svg.append('g').attr('transform', 'translate(0,0)');
    }

    this.g.selectAll('*').remove();

    const link = this.g
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(this.links)
      .enter()
      .append('line')
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    const node = this.g
      .append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(this.nodes)
      .enter()
      .append('g')
      .on('mouseover', (event, d: NodeData) => {
        d3.select(event.currentTarget).select('circle').attr('stroke', 'gold');
      })
      .on('mouseout', (event, d: NodeData) => {
        d3.select(event.currentTarget).select('circle').attr('stroke', 'white');
      });

    node
      .append('circle')
      .attr('r', 10)
      .attr('fill', (d) => d.color)
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    node
      .append('text')
      .attr('dy', 20)
      .attr('text-anchor', 'middle')
      .text((d) => d.label)
      .attr('fill', 'white');

    const simulation = d3
      .forceSimulation<NodeData>(this.nodes)
      .force(
        'link',
        d3
          .forceLink<NodeData, LinkData>(this.links)
          .id((d) => d.id)
          .distance(150)
      )
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .on('tick', () => {
        link
          .attr('x1', (d: any) => d.source.x)
          .attr('y1', (d: any) => d.source.y)
          .attr('x2', (d: any) => d.target.x)
          .attr('y2', (d: any) => d.target.y);

        node.attr('transform', (d: any) => `translate(${d.x}, ${d.y})`);
      });
  }

  /**
   * Returns an appropriate color for the node type.
   */
  private getColorForType(type: string): string {
    switch (type) {
      case 'HOST':
        return 'red';
      case 'ROUTER':
        return 'blue';
      case 'SWITCH':
        return 'green';
      default:
        return 'gray';
    }
  }

  /**
   * Returns an icon placeholder for the node type.
   */
  private getIconForType(type: string): string {
    switch (type) {
      case 'HOST':
        return '\uf109'; // Example FontAwesome icon
      case 'ROUTER':
        return '\uf0ac';
      case 'SWITCH':
        return '\uf233';
      default:
        return '\uf233';
    }
  }

  getColorByCompromisability(percentage: number): string {
    if (percentage >= 80) return '#ff4136';
    if (percentage >= 40 && percentage < 80) return '#d07200';
    if (percentage >= 20 && percentage < 40) return '#2db757';
    return '#188ce5';
  }
  
  
  

  close() {
    this.data = false;
    this.graphInstance.zoomToFit(800, 150);
  }

  showFullScreen(code: string) {
    this.selectedCodeSnippet = code;
    this.fullScreenCodeVisible = true;
  }
  



  ngOnDestroy(): void {
    window.removeEventListener('keydown', this.handleKeydown.bind(this));
  }
  
  
}
