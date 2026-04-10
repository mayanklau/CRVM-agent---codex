import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as d3 from 'd3';
import ForceGraph, { GraphData } from 'force-graph';
import { CommonService } from '../../services/common.service';

interface JsonData {
  sourceIP: string;
  destinationIP: string;
  protocol: string;
  sourcePort: number;
  destinationPort: number;
  sourceMACAddress: string;
  destinationMACAddress: string;
  sourceResolvedName: string;
  destinationResolvedName: string;
  timeStamp: string;
  srcAssetOS: string;
  srcAssetSoftware: string;
  srcAssetHardware: string;
  destAssetOS: string;
  destAssetSoftware: string;
  destAssetHardware: string;
}

interface NodeObject {
  id?: string | number;
  ip?: string;
  description?: string;
  label?: string;
  port?: string;
  mac?: string;
  type?: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

@Component({
  selector: 'app-threat-graph',
  templateUrl: './threat-graph.component.html',
  styleUrls: ['./threat-graph.component.scss'],
})
export class ThreatGraphComponent implements OnInit {
  @ViewChild('graphContainer', { static: true }) graphContainer!: ElementRef;
  public osTypes: string[] = [];
  public hardwareTypes: string[] = [];
  public softwareTypes: string[] = [];

  private selectedOS: string | null = 'None';
  private selectedHardware: string | null = 'None';
  private selectedSoftware: string | null = 'None';
  private startDate: string | null = null;
  private startTime: string | null = null;
  private endDate: string | null = null;
  private endTime: string | null = null;
  private selectedMAC: string | null = null; // Added
  private selectedPort: number | null = null; // Added

  private data: JsonData[] = [];
  private svg: any;
  private width: number = 1000;
  private height: number = 1000;
  private simulation: any;
  private zoomLayer: any;
  private tooltipDiv!: HTMLDivElement;
  private zoom: any;

  showSidebar: boolean = false;
  nodeDetails: any;

  constructor(private http: HttpClient, private commonService: CommonService) {}

  ngOnInit(): void {
    this.commonService.commonApiMethod('assetUrl', 'GET', 'assetDiscoverGraph').subscribe((response: any) => {
      if (response.success === 'True') {
        this.data = response.payload;
        this.extractFilters(this.data);
        this.createGraph(this.data);
      } else {
        console.error('Error fetching data');
      }
    });

    this.createTooltip();
  }

  createForceGraph(graphData: GraphData) {
    const myGraph = ForceGraph();
    myGraph(document.getElementById('graph') as HTMLElement)
      .backgroundColor('#101020')
      .width(1080)
      .height(600)
      .nodeRelSize(5)
      .linkColor(() => 'rgba(255,255,255,0.2)')
      .linkDirectionalParticles(1)
      .nodeAutoColorBy('label')
      .nodeLabel(
        (node: NodeObject) =>
          ` ${node.label}  ${node.port ? '<br/> Port - ' + node.port : ''}  ${
            node.mac ? '<br/> MAC - ' + node.mac : ''
          } `
      )
      .graphData(graphData);
    //----------TO DO-----------
    // .onNodeClick((node) => {
    //   this.showSidebar = true;
    //   this.nodeDetails = node;
    // })
    // myGraph.d3Force('center', null);
    myGraph.onEngineStop(() => myGraph.zoomToFit(400));
  }

  private extractFilters(data: JsonData[]): void {
    const osSet = new Set<string>();
    const hardwareSet = new Set<string>();
    const softwareSet = new Set<string>();

    data.forEach((record) => {
      osSet.add(record.srcAssetOS);
      osSet.add(record.destAssetOS);
      hardwareSet.add(record.srcAssetHardware);
      hardwareSet.add(record.destAssetHardware);
      softwareSet.add(record.srcAssetSoftware);
      softwareSet.add(record.destAssetSoftware);
    });

    this.osTypes = Array.from(osSet);
    this.hardwareTypes = Array.from(hardwareSet);
    this.softwareTypes = Array.from(softwareSet);
  }

  private createGraph(data: JsonData[]): void {
    const nodes: any[] = [];
    const links: any[] = [];
    const nodeSet = new Set<string>();

    data.forEach((record) => {
      if (!nodeSet.has(record.sourceIP)) {
        nodes.push({
          id: record.sourceIP,
          label: record.sourceIP,
          type: 'ip',
          port: record.sourcePort,
          mac: record.sourceMACAddress,
          resolvedName: record.sourceResolvedName,
          timeStamp: record.timeStamp,
        });
        nodes.push({
          id: `${record.sourceIP}-os`,
          label: record.srcAssetOS,
          type: 'os',
          parent: record.sourceIP,
          hidden: true,
        });
        nodes.push({
          id: `${record.sourceIP}-hardware`,
          label: record.srcAssetHardware,
          type: 'hardware',
          parent: record.sourceIP,
          hidden: true,
        });
        nodes.push({
          id: `${record.sourceIP}-software`,
          label: record.srcAssetSoftware,
          type: 'software',
          parent: record.sourceIP,
          hidden: true,
        });
        nodeSet.add(record.sourceIP);
      }
      if (!nodeSet.has(record.destinationIP)) {
        nodes.push({
          id: record.destinationIP,
          label: record.destinationIP,
          type: 'ip',
          port: record.destinationPort,
          mac: record.destinationMACAddress,
          resolvedName: record.destinationResolvedName,
          timeStamp: record.timeStamp,
        });
        nodes.push({
          id: `${record.destinationIP}-os`,
          label: record.destAssetOS,
          type: 'os',
          parent: record.destinationIP,
          hidden: true,
        });
        nodes.push({
          id: `${record.destinationIP}-hardware`,
          label: record.destAssetHardware,
          type: 'hardware',
          parent: record.destinationIP,
          hidden: true,
        });
        nodes.push({
          id: `${record.destinationIP}-software`,
          label: record.destAssetSoftware,
          type: 'software',
          parent: record.destinationIP,
          hidden: true,
        });
        nodeSet.add(record.destinationIP);
      }
      links.push({
        source: record.sourceIP,
        target: record.destinationIP,
        label: `${record.protocol} (${record.timeStamp})`,
      });
      links.push({
        source: record.sourceIP,
        target: `${record.sourceIP}-os`,
        hidden: true,
      });
      links.push({
        source: record.sourceIP,
        target: `${record.sourceIP}-hardware`,
        hidden: true,
      });
      links.push({
        source: record.sourceIP,
        target: `${record.sourceIP}-software`,
        hidden: true,
      });
      links.push({
        source: record.destinationIP,
        target: `${record.destinationIP}-os`,
        hidden: true,
      });
      links.push({
        source: record.destinationIP,
        target: `${record.destinationIP}-hardware`,
        hidden: true,
      });
      links.push({
        source: record.destinationIP,
        target: `${record.destinationIP}-software`,
        hidden: true,
      });
    });

    this.zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 10])
      .on('zoom', (event) => this.zoomed(event));

    this.svg = d3
      .select(this.graphContainer?.nativeElement)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height)
      .call(this.zoom);

    this.svg
      .append('defs')
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 13)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', '#95a5a6')
      .style('stroke', 'none');

    this.zoomLayer = this.svg.append('g');

    const link = this.zoomLayer
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke-width', 2)
      .attr('stroke', (d: any) => (d.hidden ? 'none' : '#95a5a6'))
      .attr('marker-end', 'url(#arrowhead)')
      .style('stroke-dasharray', (d: any) => (d.hidden ? 'none' : '10,10'))
      .each((d: any, i: string | number, nodes: { [x: string]: any }) =>
        this.animLink(d3.select(nodes[i]))
      );

    const linkLabels = this.zoomLayer
      .append('g')
      .attr('class', 'link-labels')
      .selectAll('text')
      .data(links)
      .enter()
      .append('text')
      .attr('font-size', '10px')
      .attr('fill', 'var(--text-color)')
      .attr('text-anchor', 'left')
      .text((d: any) => (d.hidden ? '' : d.label));

    const node = this.zoomLayer
      .append('g')
      .attr('class', 'nodes')
      .selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('r', 10)
      .attr('fill', (d: any) => (d.hidden ? 'none' : this.getColor(d.type))) // Dynamic color
      .on('mouseover', (event: MouseEvent, d: any) =>
        this.showTooltip(event, d)
      )
      .on('mouseout', () => this.hideTooltip())
      .on('click', (event: MouseEvent, d: any) => this.toggleChildNodes(d.id))
      .call(
        d3
          .drag<any, any>()
          .on('start', (event: any, d: any) => this.dragstarted(event, d))
          .on('drag', (event: any, d: any) => this.dragged(event, d))
          .on('end', (event: any, d: any) => this.dragended(event, d))
      );

    const labels = this.zoomLayer
      .append('g')
      .attr('class', 'labels')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .attr('font-size', '12px')
      .attr('font-family', '"ey_interstate", sans-serif')
      .attr('dx', 15) // Position labels beside the nodes
      .attr('dy', 3)
      .attr('fill', 'var(--text-color)')
      .text((d: any) => (d.hidden ? '' : d.label));

    this.simulation = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3
          .forceLink(links)
          .id((d: any) => d.id)
          .distance((d: any) => (d.hidden ? 0 : 120))
      )
      .force('charge', d3.forceManyBody().strength(-1000))
      .force('center', d3.forceCenter(this.width / 2, this.height / 2))
      .on('tick', () => {
        link
          .attr('x1', (d: any) => d.source.x)
          .attr('y1', (d: any) => d.source.y)
          .attr('x2', (d: any) => d.target.x)
          .attr('y2', (d: any) => d.target.y);

        linkLabels
          .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
          .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

        node.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y);

        labels.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y);
      });

    this.setDefaultZoom();
    this.addLegend();
    // this.createForceGraph({ nodes: nodes, links: links });
  }

  private toggleChildNodes(nodeId: string): void {
    const targetNodes = this.zoomLayer
      .selectAll('circle')
      .filter((d: any) => d.parent === nodeId);

    const targetLinks = this.zoomLayer
      .selectAll('line')
      .filter(
        (d: any) =>
          (d.source.id === nodeId && d.target.id.includes(nodeId)) ||
          (d.target.id === nodeId && d.source.id.includes(nodeId))
      );

    const isHidden = targetNodes.attr('hidden') === 'true';

    targetNodes
      .attr('hidden', !isHidden)
      .attr('fill', (d: any) => this.getColor(d.type));
    targetLinks
      .attr('hidden', !isHidden)
      .attr('stroke', (d: any) => (!isHidden ? 'none' : '#95a5a6'));

    this.simulation.alpha(1).restart();
  }

  private zoomed(event: any): void {
    this.zoomLayer.attr('transform', event.transform);
  }

  private dragstarted(event: any, d: any): void {
    if (!event.active) this.simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }

  private dragged(event: any, d: any): void {
    d.fx = event.x;
    d.fy = event.y;
  }

  private dragended(event: any, d: any): void {
    if (!event.active) this.simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }

  private createTooltip(): void {
    this.tooltipDiv = document.createElement('div');
    this.tooltipDiv.style.position = 'absolute';
    this.tooltipDiv.style.backgroundColor = '#333';
    this.tooltipDiv.style.color = '#fff';
    this.tooltipDiv.style.padding = '10px';
    this.tooltipDiv.style.borderRadius = '8px';
    this.tooltipDiv.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
    this.tooltipDiv.style.display = 'none';
    this.tooltipDiv.style.pointerEvents = 'none';
    document.body.appendChild(this.tooltipDiv);
  }

  private showTooltip(event: MouseEvent, d: any): void {
    this.tooltipDiv.innerHTML =
      d.type === 'ip'
        ? `IP: ${d.id}<br>Port: ${d.port}<br>MAC: ${d.mac}`
        : d.label;
    this.tooltipDiv.style.left = `${event.pageX + 15}px`;
    this.tooltipDiv.style.top = `${event.pageY + 15}px`;
    this.tooltipDiv.style.display = 'block';
  }

  private hideTooltip(): void {
    this.tooltipDiv.style.display = 'none';
  }

  private animLink(selection: any): void {
    selection
      .transition()
      .delay(0)
      .duration(5000)
      .ease(d3.easeLinear)
      .attrTween('stroke-dashoffset', function () {
        const i = d3.interpolateString('1000', '0');
        return function (t: any) {
          return i(t);
        };
      })
      .on('end', () => this.animLink(selection));
  }

  private getColor(type: string): string {
    switch (type) {
      case 'os':
        return '#1f77b4'; // Blue
      case 'hardware':
        return '#ff7f0e'; // Orange
      case 'software':
        return '#2ca02c'; // Green
      default:
        return '#d62728'; // Red for IPs
    }
  }

  private addLegend(): void {
    const legendData = [
      { type: 'IP', color: '#d62728' },
      { type: 'OS', color: '#1f77b4' },
      { type: 'Hardware', color: '#ff7f0e' },
      { type: 'Software', color: '#2ca02c' },
    ];

    const legend = this.svg
      .append('g')
      .attr('class', 'legend')
      .attr(
        'transform',
        `translate(${this.width - 150}, ${this.height - 100})`
      );

    legend
      .selectAll('rect')
      .data(legendData)
      .enter()
      .append('rect')
      .attr('x', 0)
      .attr('y', (d: any, i: number) => i * 20)
      .attr('width', 18)
      .attr('height', 18)
      .style('fill', (d: { color: any }) => d.color);

    legend
      .selectAll('text')
      .data(legendData)
      .enter()
      .append('text')
      .attr('x', 24)
      .attr('y', (d: any, i: number) => i * 20 + 9)
      .attr('dy', '.35em')
      .style('fill', '#fff')
      .text((d: { type: any }) => d.type);
  }

  public filterByTimeRange(): void {
    const startDateInput = document.getElementById(
      'startDate'
    ) as HTMLInputElement;
    const startTimeInput = document.getElementById(
      'startTime'
    ) as HTMLInputElement;
    const endDateInput = document.getElementById('endDate') as HTMLInputElement;
    const endTimeInput = document.getElementById('endTime') as HTMLInputElement;

    if (!startDateInput || !startTimeInput || !endDateInput || !endTimeInput) {
      console.error('One or more input elements are not found');
      return;
    }

    this.startDate = startDateInput.value;
    this.startTime = startTimeInput.value;
    this.endDate = endDateInput.value;
    this.endTime = endTimeInput.value;

    this.applyFilters();
  }

  public filterByOS(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedOS = target.value;
    this.applyFilters();
  }

  public filterByHardware(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedHardware = target.value;
    this.applyFilters();
  }

  public filterBySoftware(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedSoftware = target.value;
    this.applyFilters();
  }

  public filterByMAC(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.selectedMAC = target.value;
    this.applyFilters();
  }

  public filterByPort(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.selectedPort = target.value ? parseInt(target.value, 10) : null;
    this.applyFilters();
  }

  public clearFilters(): void {
    this.selectedOS = 'None';
    this.selectedHardware = 'None';
    this.selectedSoftware = 'None';
    this.startDate = null;
    this.startTime = null;
    this.endDate = null;
    this.endTime = null;
    this.selectedMAC = null;
    this.selectedPort = null;

    const osFilter = document.getElementById('osFilter') as HTMLSelectElement;
    const hardwareFilter = document.getElementById(
      'hardwareFilter'
    ) as HTMLSelectElement;
    const softwareFilter = document.getElementById(
      'softwareFilter'
    ) as HTMLSelectElement;
    const macFilter = document.getElementById('macFilter') as HTMLInputElement; // Added
    const portFilter = document.getElementById(
      'portFilter'
    ) as HTMLInputElement; // Added
    const startDateInput = document.getElementById(
      'startDate'
    ) as HTMLInputElement;
    const startTimeInput = document.getElementById(
      'startTime'
    ) as HTMLInputElement;
    const endDateInput = document.getElementById('endDate') as HTMLInputElement;
    const endTimeInput = document.getElementById('endTime') as HTMLInputElement;

    if (osFilter) osFilter.value = 'None';
    if (hardwareFilter) hardwareFilter.value = 'None';
    if (softwareFilter) softwareFilter.value = 'None';
    if (macFilter) macFilter.value = ''; // Added
    if (portFilter) portFilter.value = ''; // Added
    if (startDateInput) startDateInput.value = '';
    if (startTimeInput) startTimeInput.value = '';
    if (endDateInput) endDateInput.value = '';
    if (endTimeInput) endTimeInput.value = '';

    this.applyFilters();
  }

  private applyFilters(): void {
    const filteredData = this.data.filter((record) => {
      const recordDate = new Date(record.timeStamp);
      const startDate = this.startDate
        ? new Date(`${this.startDate}T${this.startTime}Z`)
        : null;
      const endDate = this.endDate
        ? new Date(`${this.endDate}T${this.endTime}Z`)
        : null;
      const matchesTimeRange =
        (!startDate || recordDate >= startDate) &&
        (!endDate || recordDate <= endDate);

      const matchesOS =
        this.selectedOS === 'None' ||
        record.srcAssetOS === this.selectedOS ||
        record.destAssetOS === this.selectedOS;
      const matchesHardware =
        this.selectedHardware === 'None' ||
        record.srcAssetHardware === this.selectedHardware ||
        record.destAssetHardware === this.selectedHardware;
      const matchesSoftware =
        this.selectedSoftware === 'None' ||
        record.srcAssetSoftware === this.selectedSoftware ||
        record.destAssetSoftware === this.selectedSoftware;
      const matchesMAC =
        !this.selectedMAC ||
        record.sourceMACAddress === this.selectedMAC ||
        record.destinationMACAddress === this.selectedMAC; // Added
      const matchesPort =
        !this.selectedPort ||
        record.sourcePort === this.selectedPort ||
        record.destinationPort === this.selectedPort; // Added

      return (
        matchesTimeRange &&
        matchesOS &&
        matchesHardware &&
        matchesSoftware &&
        matchesMAC &&
        matchesPort
      );
    });

    d3.select(this.graphContainer?.nativeElement).select('svg').remove();
    this.createGraph(filteredData);
  }

  public setDefaultZoom(): void {
    const container =
      this.graphContainer?.nativeElement?.getBoundingClientRect();
    const scale =
      Math.min(container.width / this.width, container.height / this.height) *
      0.2; // Scale to fit
    const translate = [
      (container.width - this.width * scale) / 2,
      (container.height - this.height * scale) / 2,
    ]; // Center

    this.svg
      .transition()
      .duration(750)
      .call(
        this.zoom.transform,
        d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
      );
  }
}
