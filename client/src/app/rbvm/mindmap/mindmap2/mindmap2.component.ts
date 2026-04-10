import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ViewEncapsulation,
  Input,
  OnInit,
  SimpleChanges,
  OnChanges,
} from '@angular/core';
import * as d3 from 'd3';
import { HttpClient } from '@angular/common/http';
import { CommonService } from '../../../services/common.service';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

interface HostData {
  hostIP: any;
  hostFQDN: string;
  hostOS: string;
}

interface MindMapResponse {
  success: boolean;
  message: string;
  payload: HostData[];
}

@Component({
  selector: 'app-mindmap2',
  templateUrl: './mindmap2.component.html',
  styleUrls: ['./mindmap2.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class Mindmap2Component implements OnInit, AfterViewInit {
  @ViewChild('chart')
  private chartContainer!: ElementRef;
  @Input()
  cveId!: string;

  margin = { top: 50, right: 200, bottom: 50, left: 200 };
  width = 1200;
  height = 800;
  svg: any;
  treeGrp: any;
  treeData: any;
  element: any;
  treemap: any;
  transitionDelay = 500;
  cveData!: { name: string; children: any; visible: boolean };
  errorMessage: any;

  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    public config: DynamicDialogConfig
  ) {}

  ngOnInit() {
    if (this.config.data && this.config.data.cveId) {
      this.cveId = this.config.data.cveId;
      this.fetchData();
    } else {
    }
  }

  fetchData() {
    this.commonService
      .commonApiMethod('rbvmURL', 'GET', 'getMindMapCVEDetails', {
        cveid: this.cveId,
      })
      .subscribe({
        next: (res: MindMapResponse) => {
          if (res.success && res.payload) {
            this.errorMessage = null; // Clear any existing error messages
            this.cveData = {
              name: this.cveId,
              visible: false,
              children: res.payload.map((host: HostData) => ({
                name: host.hostIP,
                visible: false, // Default to hidden for IP nodes
                active: true,
                children: [
                  // { name: 'CVEs: 5' },
                  // { name: 'Ransomware: 2' },
                  // { name: 'Patches: 3' }
                ],
              })),
            };
            this.updateMindmap();
          } else {
            this.errorMessage =
              'Data fetch was successful but no payload: ' + res.message;
          }
        },
        error: (error) => {
          this.errorMessage = 'Error fetching mind map data: ' + error.message;
        },
      });
  }

  updateMindmap() {
    if (this.errorMessage === null) {
      this.treeData = d3.hierarchy(this.cveData, (d) =>
        d.visible ? d.children : []
      );
      this.drawMindmap();
    }
  }

  ngAfterViewInit() {
    this.element = this.chartContainer.nativeElement;
    this.treemap = d3
      .tree()
      .size([
        this.height - this.margin.top - this.margin.bottom,
        this.width - this.margin.left - this.margin.right,
      ]);
    this.svg = d3
      .select(this.element)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);
  }

  drawMindmap() {
    this.svg.selectAll('*').remove();
    this.treeData = this.treemap(this.treeData);
    this.treeGrp = this.svg
      .append('g')
      .attr(
        'transform',
        'translate(' + this.margin.left + ',' + this.margin.top + ')'
      );

    let node = this.treeGrp
      .selectAll('.node')
      .data(this.treeData.descendants())
      .enter()
      .append('g')
      .attr(
        'class',
        (d: any) => 'node' + (d.children ? ' node-branch' : ' node-leaf')
      )
      .attr('transform', (d: any) => 'translate(' + d.y + ',' + d.x + ')')
      .on('click', (_event: any, d: { data: any }) => {
        // Use arrow function to maintain 'this' context
        this.handleNodeClick(d.data);
      });

    node
      .append('rect')
      .attr('width', 250)
      .attr('height', 40)
      .attr('x', -125)
      .attr('y', -20)
      .attr('rx', 10)
      .attr('ry', 10)
      .style('fill', this.fillColor);

    node
      .append('text')
      .attr('dy', '.35em')
      .text((d: any) => `${d.data.name}`)
      .style('font-size', '16px')
      .style('fill', 'white')
      .style('text-anchor', 'middle');

    node
      .filter(
        (d: { children: any; _children: any }) => d.children || d._children
      )
      .append('text')
      .attr('class', 'arrow')
      .attr('dx', -75) // Position the arrow to the left of the rectangle
      .attr('dy', '0.35em')
      .attr('text-anchor', 'middle')
      .text((d: { children: any }) => (d.children ? '▼' : '►')) // Down arrow if expanded, right arrow if collapsed
      .style('font-size', '12px')
      .style('cursor', 'pointer')
      .on('click', (_event: any, d: { children: any; _children: any }) => {
        d.children = d.children ? null : d._children;
        this.updateMindmap();
      });

    let link = this.treeGrp
      .selectAll('.link')
      .data(this.treeData.descendants().slice(1))
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', this.linkPath)
      .style('fill', 'none')
      .style('stroke', '#ccc')
      .style('stroke-width', '2px');
  }

  handleNodeClick(node: any): void {
    if (!node.children.length) {
      this.commonService
        .commonApiMethod('rbvmURL', 'GET', 'getMindMapIpDetails', {
          hostip: node.name,
        })
        .subscribe((res) => {
          if (res.success) {
            node.children = [
              {
                name: `CVEs: ${
                  res.payload.find(
                    (p: { data: string }) => p.data === 'cveCount'
                  ).Count
                }`,
              },
              {
                name: `Ransomware: ${
                  res.payload.find(
                    (p: { data: string }) => p.data === 'ransomewareCount'
                  ).Count
                }`,
              },
              {
                name: `Patches: ${
                  res.payload.find(
                    (p: { data: string }) => p.data === 'patchCount'
                  ).Count
                }`,
              },
            ];
            node.visible = true; // Automatically expand the node
            this.updateMindmap();
          }
        });
    } else {
      node.visible = !node.visible; // Toggle visibility if children already loaded
      this.updateMindmap();
    }
  }

  fillColor(d: any) {
    if (d.depth === 0) {
      return 'rgb(255, 213, 79)';
    } else if (d.depth === 1) {
      return 'rgb(61, 128, 223)';
    } else if (d.data.name.startsWith('CVEs:')) {
      return 'rgb(255, 0, 0)';
    } else if (d.data.name.startsWith('Ransomware:')) {
      return 'rgb(255, 0, 0)';
    } else if (d.data.name.startsWith('Patches:')) {
      return 'rgb(0, 128, 0)';
    } else {
      return 'rgb(128, 128, 128)'; // Default for lower levels
    }
  }

  // fillColor(d: any) {
  //   if (d.depth === 0) return 'rgb(255, 213, 79)';
  //   else if (d.depth === 1) return 'rgb(61, 128, 223)';
  //   else if (d.data.name.startsWith('CVEs')) return 'rgb(255, 213, 79)';
  //   else if (d.data.name.startsWith('Ransomware')) return 'rgb(255, 160, 122)';
  //   else if (d.data.name.startsWith('Patches')) return 'rgb(210, 180, 140)';
  //   return 'rgb(128, 128, 128)';
  // }

  linkPath(d: any) {
    return (
      'M' +
      (d.y - 250 / 2) +
      ' ' +
      d.x +
      ' C ' +
      (d.y + d.parent.y) / 2 +
      ' ' +
      d.x +
      ', ' +
      (d.y + d.parent.y) / 2 +
      ' ' +
      d.parent.x +
      ', ' +
      (d.parent.y + 250 / 2) +
      ' ' +
      d.parent.x
    );
  }
}
