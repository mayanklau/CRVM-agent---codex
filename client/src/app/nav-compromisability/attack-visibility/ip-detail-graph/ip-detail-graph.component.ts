import { Component, OnInit } from '@angular/core';
import ForceGraph, { GraphData } from 'force-graph';
import { CommonService } from '../../../services/common.service';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LoaderService } from '../../../services/loader.service';

interface NodeObject {
  id?: string | number;
  ip?: string;
  icon?: string | undefined;
  label?: string;
  color?: string;
  img?: any;
  type?: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

@Component({
  selector: 'app-ip-detail-graph',
  templateUrl: './ip-detail-graph.component.html',
  styleUrl: './ip-detail-graph.component.scss',
})
export class IpDetailGraphComponent implements OnInit {
  nodeDetails: any = {};
  showSidebar: boolean = false;
  addressNetwork = '';
  nodes: any[] = [];
  links!: any[];

  constructor(
    public config: DynamicDialogConfig,
    private loaderService: LoaderService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.addressNetwork = this.config.data.ip;
    this.createData();
  }

  createData() {
    this.loaderService.show();
    const requestBody = {
      hostip: this.addressNetwork,
      zoneId: 1,
      scannerId: 1,
    };
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'TotalIPCounts', requestBody)
      .subscribe((response: any) => {
        const countNodes = this.parseCountsResponse(response);
        this.nodes = [
          {
            id: this.addressNetwork,
            label: this.addressNetwork,
            type: 'hardware',
            img: this.getImage('computer_white'),
          },
          ...countNodes,
        ];

        this.links = [
          ...countNodes.map((child) => ({
            source: this.addressNetwork,
            target: child.id,
          })),
        ];
        this.createForceGraph({ nodes: this.nodes, links: this.links });
      });
  }

  private parseCountsResponse(response: any) {
    const counts = [
      { key: 'kevCount', label: 'KEV', color: 'orange', img: 'bug-icon' },
      {
        key: 'epssCount',
        label: 'EPSS',
        color: 'blue',
        img: 'device_hub_white',
      },
      { key: 'patchNetCount', label: 'Patch', color: 'green', img: 'security' },
      {
        key: 'cweCount',
        label: 'CWE',
        color: 'purple',
        img: 'iot_white',
      },
      {
        key: 'exploitDbMapVUlCount',
        label: 'ExploitDB',
        color: 'yellow',
        img: 'exploit-db-vul',
      },
      {
        key: 'ransomwareNetCount',
        label: 'Ransomware',
        color: 'pink',
        img: 'Attacker',
      },
    ];
    return counts.map((count) => ({
      id: `${count.label}`,
      IpAddress: 'N/A',
      label: `${count.label}: ${response[count.key]?.[0]?.Count || 0}`,
      img: this.getImage(count.img),
      color: count.color,
      type: count.label,
    }));
  }

  getImage(type: string) {
    const img = new Image();
    img.src = `./assets/icons/${type}.svg`;
    return img;
  }

  createForceGraph(graphData: GraphData) {
    const myGraph = ForceGraph();
    myGraph(document.getElementById('graph') as HTMLElement)
      .width(
        (document.getElementById('graph') as HTMLElement).offsetWidth - 480
      )
      .height(window.innerHeight - 180)
      .nodeRelSize(5)
      .nodeAutoColorBy('label')
      .linkColor(() => 'rgba(45, 66, 255,0.6)')
      .linkDirectionalParticles(1)
      .zoom(4)
      .nodeCanvasObject((node: NodeObject, ctx) => {
        const size = 6;
        ctx.drawImage(
          node.img,
          node.x ? node.x - size / 2 : 0,
          node.y ? node.y - size / 2 : 0,
          size,
          size
        );
      })
      .nodeLabel((node: NodeObject) => ` ${node.label} `)
      .linkDirectionalParticles(1)
      .graphData(graphData)
      .onNodeClick((node) => {
        this.showSidebar = true;
        this.nodeDetails = node;
      });

    this.loaderService.hide();
  }

  closeSidebar() {
    this.showSidebar = false;
  }

  // API hardcoded response --- to use when vpn stops working
  getAPIResponse() {
    return {
      success: 'True',
      message:
        'Total Known Exploitable Vulnarabilities(KEV) count for all Scanned Hosts is Provided',
      payload: [
        {
          Count: 7,
        },
      ],
      hostNetCount: [
        {
          Count: 267,
        },
      ],
      exploitDbMapVUlCount: [
        {
          Count: 7,
        },
      ],
      cweCount: [
        {
          Count: 162,
        },
      ],
      epssCount: [
        {
          Count: 205,
        },
      ],
      patchNetCount: [
        {
          Count: 86,
        },
      ],
      ransomwareNetCount: [
        {
          netRansomwareDetections: 7,
          anonymousGroupLead: '7',
          knownGroupLead: '0',
        },
      ],
    };
  }
}
