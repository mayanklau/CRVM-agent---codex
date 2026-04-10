import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  AfterViewInit,
  Input, // Added Input
  OnChanges, // Added OnChanges
  SimpleChanges, // Added SimpleChanges
} from '@angular/core';
import * as d3 from 'd3';
import { CommonService } from '../../../services/common.service';
import { MessageService } from 'primeng/api';

interface Node {
  id: string;
  type: string;
  children?: Node[];
  visible: boolean;
}

@Component({
  selector: 'app-sample-mindmap',
  templateUrl: './sample-mindmap.component.html',
  styleUrls: ['./sample-mindmap.component.scss'],
})
export class SampleMindmapComponent
  implements OnInit, AfterViewInit, OnChanges
{
  @ViewChild('chart') private chartContainer!: ElementRef;
  private svg: any;
  private root!: d3.HierarchyPointNode<Node>;
  private treeLayout = d3.tree<Node>().size([2 * Math.PI, 500]);

  // public searchIP: string = '';
  @Input() searchIP: string = ''; // Added Input property
  public ips: string[] = [
    '192.168.2.10',
    '192.168.2.11',
    '192.168.2.12',
    '192.168.2.13',
    '192.168.2.14',
    '192.168.2.15',
    '192.168.2.16',
    '192.168.2.17',
    '192.168.2.18',
    '192.168.2.19',
    '192.168.2.2',
    '192.168.2.21',
    '192.168.2.4',
    '192.168.2.5',
    '192.168.2.6',
    '192.168.2.8',
    '192.168.2.9',
  ];
  public filteredIps: string[] = [];
  isSearchClicked: boolean = false;
  g: any;

  constructor(
    private commonService: CommonService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initializeMindmap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Added ngOnChanges method
    if (changes['searchIP'] && changes['searchIP'].currentValue) {
      this.searchIPDetails(this.searchIP); // Trigger search when searchIP changes
    }
  }

  initializeMindmap(): void {
    const element = this.chartContainer.nativeElement;
    const width = 928;
    const height = width;
    const cx = width * 0.5;
    const cy = height * 0.54;
    const radius = Math.min(width, height) / 2 - 80;

    this.svg = d3
      .select(element)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', [-cx, -cy, width, height])
      .attr('style', 'width: 100%; height: auto; font: 10px sans-serif;');

    this.g = this.svg.append('g');

    // Setup zoom and pan
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event) => {
        this.g.attr('transform', event.transform);
      });

    this.svg.call(zoom);
  }

  searchIPDetails(searchIP: string): void {
    if (!searchIP) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Please enter a valid IP address.',
      });
      return;
    }
    this.isSearchClicked = true;
    this.commonService.getATDIPDetails(searchIP).subscribe({
      next: (data) => {
        let rootNode: Node = {
          id: searchIP,
          type: 'IP',
          children: [],
          visible: true,
        };
        data.payload.forEach((item: { cveID: any }) => {
          rootNode.children?.push({
            id: item.cveID,
            type: 'CVE',
            children: [],
            visible: true,
          });
        });
        this.root = this.treeLayout(d3.hierarchy(rootNode));
        this.update();
      },
      error: (err) => {
        console.error('Failed to fetch data:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to fetch data. Check console for details.',
        });
      },
    });
  }

  filterIPs(event: any): void {
    this.isSearchClicked = false;
    let query = event.query;
    this.filteredIps = this.ips.filter((ip) => ip.includes(query));
  }

  nodeClickHandler(event: any, node: d3.HierarchyPointNode<Node>): void {
    event.stopPropagation(); // Stop the event from bubbling
    if (!node.data.children || node.data.children.length === 0) {
      this.fetchChildren(node);
    } else {
      this.toggleVisibility(node, !node.data.visible); // Toggle visibility and recursively hide/show children
    }
  }

  fetchChildren(node: d3.HierarchyPointNode<Node>): void {
    if (node.data.type === 'CVE') {
      this.commonService.getATDCVEDetails(node.data.id).subscribe((data) => {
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
      this.commonService.getATDAttackDetails(node.data.id).subscribe((data) => {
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
      node.children.forEach((child) => this.toggleVisibility(child, isVisible)); // Recursively toggle all children
    }
    this.updateHierarchy();
  }

  updateHierarchy(): void {
    this.root = this.treeLayout(d3.hierarchy(this.root.data)); // Ensure the tree layout is recalculated
    this.update();
  }

  update(): void {
    this.g.selectAll('*').remove();

    const links = this.root.links();
    const nodes = this.root.descendants();

    const tooltip = d3.select('#d3-tooltip');

    this.g
      .selectAll('.link')
      .data(links)
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr(
        'd',
        d3
          .linkRadial()
          .angle((d: any) => d.x)
          .radius((d: any) => d.y)
      )
      .style('stroke', 'yellow')
      .style('stroke-opacity', 0.4)
      .style('stroke-width', 1.5)
      .style('fill', 'none');

    const node = this.g
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr(
        'transform',
        (d: { x: number; y: number }) =>
          `rotate(${(d.x * 180) / Math.PI - 90}) translate(${d.y},0)`
      );

    node
      .append('circle')
      .attr('r', 5)
      .style('fill', (d: { data: { type: string } }) => {
        switch (d.data.type) {
          case 'IP':
            return 'lightblue';
          case 'CVE':
            return 'maroon';
          case 'Attack Technique':
            return 'orange';
          case 'Defend Technique':
            return 'lightgreen';
          default:
            return 'gray';
        }
      });

    node
      .append('text')
      .attr('dy', '0.31em')
      .attr('x', (d: { x: number }) => (d.x < Math.PI ? 6 : -6)) // Adjust text position based on angle
      .attr('text-anchor', (d: { x: number }) =>
        d.x < Math.PI ? 'start' : 'end'
      ) // Set text anchor based on angle
      .attr(
        'transform',
        (d: { x: number }) => `rotate(${d.x >= Math.PI ? 180 : 0})`
      ) // Rotate text for readability
      .attr('paint-order', 'stroke')
      .attr('stroke', 'white') // Set stroke to white for better visibility
      .attr('fill', 'white') // Set fill to white for text color
      .text(
        (d: { data: { type: string; id: string } }) =>
          `${d.data.type}: ${d.data.id}`
      )
      .on(
        'mouseover',
        function (
          event: { pageX: number; pageY: number },
          d: { data: { description: string } }
        ) {
          tooltip.transition().duration(200).style('opacity', 0.9);
          tooltip
            .html(d.data.description)
            .style('left', event.pageX + 10 + 'px')
            .style('top', event.pageY - 28 + 'px');
        }
      )
      .on('mousemove', function (event: { pageX: number; pageY: number }) {
        tooltip
          .style('left', event.pageX + 10 + 'px')
          .style('top', event.pageY - 28 + 'px');
      })
      .on('mouseout', function () {
        tooltip.transition().duration(500).style('opacity', 0);
      });

    node.on('click', (event: any, d: d3.HierarchyPointNode<Node>) =>
      this.nodeClickHandler(event, d)
    );
  }
}
