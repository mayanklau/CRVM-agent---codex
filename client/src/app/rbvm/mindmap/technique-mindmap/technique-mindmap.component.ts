import { Component, AfterViewInit, ViewChild, ElementRef, ViewEncapsulation, OnInit, Input } from '@angular/core';
import * as d3 from 'd3';
import { CommonService } from '../../../services/common.service';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

interface TechniqueData {
  techniqueID: string;
  tacticID: string;
  associatedCVEIDs: { cveID: string }[];
}

interface MindMapResponse {
  success: boolean;
  message: string;
  payload: TechniqueData[];
}

@Component({
  selector: 'app-technique-mindmap',
  templateUrl: './technique-mindmap.component.html',
  styleUrls: ['./technique-mindmap.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TechniqueMindmapComponent implements OnInit, AfterViewInit {
  @ViewChild('chart') private chartContainer!: ElementRef;
  @Input() techniqueName!: string;

  margin = { top: 400, right: 600, bottom: 400, left: 600 };
  width = 7000;  // Increased width for better layout handling
  height = 7000; // Increased height to accommodate more nodes without overlap
  svg: any;
  treeGrp: any;
  treeData: any;
  treemap: any;
  techniqueData!: { name: string; children: any; visible: boolean };
  errorMessage: any;
  element: any;

  constructor(private commonService: CommonService, public config: DynamicDialogConfig) {}

  ngOnInit() {
    if (this.config.data && this.config.data.techniqueName) {
      this.techniqueName = this.config.data.techniqueName;
      this.fetchData();
    } else {
    }
  }

  fetchData() {
    this.commonService.commonApiMethod('rbvmURL', 'GET', 'getMindmapTechniqueDetails', {techniqueName: this.techniqueName} ).subscribe({
      next: (res: MindMapResponse) => {
        if (res.success && res.payload) {
          this.errorMessage = null; 
          this.techniqueData = {
            name: `Technique ID: ${res.payload[0].techniqueID}`,
            visible: true,
            children: res.payload.map(tech => ({
              name: `Tactic ID: ${tech.tacticID}`,
              visible: false,
              children: tech.associatedCVEIDs.map(cve => ({
                name: cve.cveID,
                visible: false,
                children: []  // Placeholder for dynamically fetched IPs
              }))
            }))
          };
          this.updateMindmap();
        } else {
          this.errorMessage = 'Data fetch was successful but no payload: ' + res.message;
        }
      },
      error: (error) => {
        this.errorMessage = 'Error fetching mind map data: ' + error.message;
      }
    });
  }

  updateMindmap() {
    if (this.errorMessage === null) {
      this.treeData = d3.hierarchy(this.techniqueData, d => d.visible ? d.children : []);
      this.drawMindmap();
    }
  }

  ngAfterViewInit() {
    this.element = this.chartContainer.nativeElement;
    this.treemap = d3.tree()
      .size([this.height, this.width])
      .nodeSize([70, 300]);  // Adjusting node sizes for better spacing
    this.svg = d3.select(this.element).append("svg")
      .attr("width", this.width)
      .attr("height", this.height);
  }

  drawMindmap() {
    this.svg.selectAll("*").remove();
    this.treeData = this.treemap(this.treeData);
    this.treeGrp = this.svg.append("g")
      .attr("transform", "translate(" + this.margin.left + "," + this.margin.top + ")");

    let links = this.treeGrp.selectAll(".link")
      .data(this.treeData.links())
      .enter().append("path")
      .attr("class", "link")
      .attr("d", (d: { source: { y: any; x: any; }; target: { y: any; x: any; }; }) => {
        return "M" + d.source.y + "," + d.source.x
             + "C" + (d.source.y + d.target.y) / 2 + "," + d.source.x
             + " " + (d.source.y + d.target.y) / 2 + "," + d.target.x
             + " " + d.target.y + "," + d.target.x;
      })
      .style("fill", "none")
      .style("stroke", "#ccc")
      .style("stroke-width", "2px");

    let node = this.treeGrp.selectAll(".node")
      .data(this.treeData.descendants())
      .enter().append("g")
      .attr("class", (d: { children: any; }) => "node" + (d.children ? " node--internal" : " node--leaf"))
      .attr("transform", (d: { y: string; x: string; }) => "translate(" + d.y + "," + d.x + ")")
      .on('click', (_event: any, d: { data: any; }) => this.handleNodeClick(d.data));

    node.append("rect")
      .attr("width", (d: { data: { name: string | any[]; }; }) => d.data.name.length * 6 + 20)
      .attr("height", 40)
      .attr("x", (d: { data: { name: string | any[]; }; }) => -(d.data.name.length * 6 + 20) / 2)
      .attr("y", -20)
      .attr("rx", 10)
      .attr("ry", 10)
      .style("fill", this.fillColor);

    node.append("text")
      .attr("dy", "0.35em")
      .attr("x", 0)
      .style("text-anchor", "middle")
      .text((d: { data: { name: any; }; }) => d.data.name)
      .style("font-size", "12px")
      .style("fill", "white");
}

  handleNodeClick(node: any): void {
    if (node.children && node.children.length > 0) {
      node.visible = !node.visible;
      this.updateMindmap();
    } else if (!node.children || node.children.length === 0 && node.name.startsWith('CVE-')) {
      this.commonService.commonApiMethod('rbvmURL', 'GET', 'getMindMapIpDetails', {hostip: node.name} ).subscribe(res => {
        if (res.success) {
          node.children = res.payload.map((ip: { hostIP: any; cveCount: any; ransomwareCount: any; patchCount: any; }) => ({
            name: ip.hostIP,
            visible: false,
            children: [
              { name: `CVEs: ${ip.cveCount}` },
              { name: `Ransomware: ${ip.ransomwareCount}` },
              { name: `Patches: ${ip.patchCount}` }
            ]
          }));
          node.visible = true;
          this.updateMindmap();
        }
      });
    }
  }

  fillColor(d: any) {
    if (d.depth === 0) {
      return 'rgb(255, 213, 79)';
    } else if (d.depth === 1) {
      return 'rgb(61, 128, 223)';
    } else {
      return 'rgb(128, 128, 128)';
    }
  }
}