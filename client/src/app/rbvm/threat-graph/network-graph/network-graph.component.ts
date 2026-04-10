import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import ForceGraph, { GraphData, LinkObject } from 'force-graph';
import { CommonService } from '../../../services/common.service';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as ExcelJS from 'exceljs';
// add this with your other imports
import * as d3 from 'd3-force';



// interface JsonData {
//   sourceIP: string;
//   destinationIP: string;
//   protocol: string;
//   sourcePort: number;
//   destinationPort: number;
//   sourceMACAddress: string;
//   destinationMACAddress: string;
//   sourceResolvedName: string;
//   destinationResolvedName: string;
//   timeStamp: string;
//   srcAssetOS: string;
//   srcAssetSoftware?: string[];
//   srcAssetHardware: string;
//   destAssetOS: string;
//   destAssetSoftware?: string[];
//   destAssetHardware: string;
// }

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
  // keep the original single string fields (for backward compat)
  srcAssetSoftware: string;
  destAssetOS: string;
  destAssetSoftware: string;

  // NEW arrays (what your graph/filter code reads)
  srcAssetSoftwares?: string[];   // note the 's'
  destAssetSoftwares?: string[];  // note the 's'

  srcAssetHardware: string;
  destAssetHardware: string;
}


interface NodeObject {
  id?: string | number;
  ip?: string;
  description?: string;
  label?: string;
  port?: string;
  img?: any;
  mac?: string;
  type?: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

// Extend force-graph's link with our flags/metadata
type LinkWithHidden = LinkObject & {
  hidden?: boolean;
  label?: string;
};

// GraphData that uses our extended link type
type GraphDataWithHidden = {
  nodes: any[];
  links: LinkWithHidden[];
};


@Component({
  selector: 'app-network-graph',
  templateUrl: './network-graph.component.html',
  styleUrl: './network-graph.component.scss',
})
export class NetworkGraphComponent {
  public osTypes: string[] = [];
  public hardwareTypes: string[] = [];
  public softwareTypes: string[] = [];

  private selectedOS: string | null = 'None';
  private selectedHardware: string | null = 'None';
  // private selectedSoftware: string | null = 'None';
  private selectedSoftware: string = 'None';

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

  // --- expand/collapse state ---
private fg: any;  // ForceGraph instance

// private fullGraph: GraphData = { nodes: [], links: [] };     // all nodes/links
// private visibleGraph: GraphData = { nodes: [], links: [] };  // currently shown

// // map of parent IP -> its child nodes+links (OS, HW, Software)
// private childrenMap = new Map<string, { nodes: any[]; links: any[] }>();

private fullGraph: GraphDataWithHidden = { nodes: [], links: [] };
private visibleGraph: GraphDataWithHidden = { nodes: [], links: [] };
private childrenMap = new Map<string, { nodes: any[]; links: LinkWithHidden[] }>();


// which parents are expanded
private expandedParents = new Set<string>();


  private readonly localJsonUrl = 'assets/asset_discoverGraph.v2.json'

  showSidebar: boolean = false;
  nodeDetails: any;

  dropdownVisible: boolean = false;

  downloadOptions = [
    {
      label: 'Export to Excel',
      icon: 'pi pi-file-excel',
      command: () => this.exportToExcel(),
      styleClass: 'excel-option'
    },
    {
      label: 'Export to PDF',
      icon: 'pi pi-file-pdf',
      command: () => this.exportToPDF(),
      styleClass: 'pdf-option'
    }
  ];

  constructor(private http: HttpClient, private commonService: CommonService) {}

  ngOnInit(): void {
    // this.commonService.commonApiMethod('assetUrl', 'GET', 'assetDiscoverGraph').subscribe((response: any) => {
    //   if (response.success === 'True') {
    //     this.data = response.payload;
    //     this.extractFilters(this.data);
    //     this.createGraph(this.data);
    //   } else {
    //     console.error('Error fetching data');
    //   }
    // });

      this.http
    .get<{ success: string; message: string; payload: JsonData[] }>(this.localJsonUrl)
    .subscribe({
      next: (response) => {
        this.data = response.payload;
        this.extractFilters(this.data);
        this.createGraph(this.data);
      },
      error: (err) => console.error('Error reading local JSON', err)
    });
  }

//   createForceGraph(graphData: GraphData) {
//     const myGraph = ForceGraph();
//     myGraph(document.getElementById('graph') as HTMLElement)
//       .width(
//         (document.getElementById('graph') as HTMLElement).offsetWidth - 100
//       )
//       .height(window.innerHeight - 80)
//       .nodeRelSize(5)
//       // .linkColor(() => 'rgba(255,255,255,0.2)')
//       // .linkDirectionalParticles(1)

// //       .backgroundColor(this.noir.bg)                   // darker canvas
// // .linkColor(() => this.rgba(this.noir.cyan, 0.16))// muted teal links
// // .linkWidth(0.6)                                  // thin lines
// // .linkDirectionalParticles(0)                     // no moving dots (minimal)
// .backgroundColor(this.noir.bg)
// .linkColor(() => this.rgba(this.noir.cyan, 0.18))
// .linkWidth(0.7)
// .linkDirectionalParticles(2)                         // ⬅️ pulses back on
// .linkDirectionalParticleWidth(1.4)
// .linkDirectionalParticleSpeed(() => 0.004)           // slow, readable
// .linkDirectionalParticleColor(() => this.rgba(this.noir.cyan, 0.55))



// //       .linkColor(() => this.rgba(this.neon.cyan, 0.25))   // neon cyan beams
// // .linkWidth(0.7)
// // .linkDirectionalParticles(2)
// // .linkDirectionalParticleWidth(2)
// // .linkDirectionalParticleColor(() => this.neon.pink) // pink tracer pulses

//       // .nodeCanvasObject((node: NodeObject, ctx) => {
//       //   const size = 6;
//       //   ctx.drawImage(
//       //     node.img,
//       //     node.x ? node.x - size / 2 : 0,
//       //     node.y ? node.y - size / 2 : 0,
//       //     size,
//       //     size
//       //   );
//       // })
// //       .nodeCanvasObject((node: NodeObject, ctx) => {
// //   const size = 6;
// //   const x = (node.x ?? 0);
// //   const y = (node.y ?? 0);

// //   const img = node.img as HTMLImageElement | undefined;

// //   // If image not ready or broken, draw a simple dot instead of crashing
// //   if (!img || !img.complete || img.naturalWidth === 0) {
// //     ctx.beginPath();
// //     ctx.arc(x, y, size / 2, 0, Math.PI * 2);
// //     ctx.fill(); // uses current fillStyle (white by default from lib)
// //     return;
// //   }

// //   ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
// // })

// //       .nodeCanvasObject((node: NodeObject, ctx) => {
// //   const size = 10; // a bit larger so the neon reads crisply
// //   const x = (node.x ?? 0);
// //   const y = (node.y ?? 0);

// //   // neon color per type/app
// //   const glow = this.nodeNeonColor(node);

// //   // outer glow aura
// //   ctx.save();
// //   ctx.beginPath();
// //   ctx.arc(x, y, size * 0.9, 0, Math.PI * 2);
// //   ctx.fillStyle = this.rgba(glow, 0.14);
// //   ctx.shadowColor = glow;
// //   ctx.shadowBlur = 24;
// //   ctx.fill();

// //   // neon ring
// //   ctx.lineWidth = 1.2;
// //   ctx.strokeStyle = this.rgba(glow, 0.8);
// //   ctx.stroke();
// //   ctx.restore();

// //   // draw icon (tinted), or a dot if not ready
// //   const img = node.img as HTMLImageElement | undefined;
// //   if (!img || !img.complete || img.naturalWidth === 0) {
// //     ctx.beginPath();
// //     ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
// //     ctx.fillStyle = this.neon.white;
// //     ctx.fill();
// //     return;
// //   }

// //   // recolor the existing icon without changing the asset file
// //   const tinted = this.tintIcon(img, glow, size);
// //   ctx.drawImage(tinted, x - size / 2, y - size / 2, size, size);
// // })

// .nodeCanvasObject((node: NodeObject, ctx) => {
//   // slightly different sizes by type (subtle)
//   const size =
//     node.type === 'ip' ? 14 :
//     (node.type === 'os' || node.type === 'hardware') ? 11 : 9;

//   const x = (node.x ?? 0);
//   const y = (node.y ?? 0);
//   const color = this.nodeNoirColor(node);

//   // very soft aura
//   ctx.save();
//   ctx.beginPath();
//   ctx.arc(x, y, size * 0.95, 0, Math.PI * 2);
//   ctx.fillStyle = this.rgba(color, 0.10);  // low alpha
//   ctx.shadowColor = this.rgba(color, 0.25);
//   ctx.shadowBlur = 10;                     // soft, not flashy
//   ctx.fill();

//   // thin ring
//   ctx.lineWidth = 1;
//   ctx.strokeStyle = this.rgba(color, 0.35);
//   ctx.stroke();
//   ctx.restore();

//   // draw the ORIGINAL icon (no tinting) for clarity
//   const img = node.img as HTMLImageElement | undefined;
//   if (!img || !img.complete || img.naturalWidth === 0) {
//     // fallback dot if icon isn't ready
//     ctx.beginPath();
//     ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
//     ctx.fillStyle = this.noir.white;
//     ctx.fill();
//     return;
//   }
//   ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
// })



//       .nodeAutoColorBy('label')
//       .nodeLabel(
//         (node: NodeObject) =>
//           ` ${node.label}  ${node.port ? '<br/> Port - ' + node.port : ''}  ${
//             node.mac ? '<br/> MAC - ' + node.mac : ''
//           } `
//       )
//       .graphData(graphData);

//       // 1) spread siblings apart
// // myGraph.d3Force(
// //   'collide',
// //   d3.forceCollide()
// //     .radius((n: any) => {
// //       // a little bigger than the icon so they don’t overlap
// //       if (n.type === 'software') return 16;      // children
// //       if (n.type === 'os' || n.type === 'hardware') return 18;
// //       return 22;                                 // IP / core nodes
// //     })
// //     .iterations(2)
// // );

// // // 2) keep child links at a nice halo distance from the parent
// // const linkForce: any = myGraph.d3Force('link'); // this is created by force-graph
// // if (linkForce) {
// //   linkForce
// //     .distance((l: any) => (l.hidden ? 56 : 140))   // hidden==child link
// //     .strength((l: any) => (l.hidden ? 1.0 : 0.2)); // child links strong, core links softer
// // }

// // // 3) gentle repulsion (prevents clumps)
// // myGraph.d3Force(
// //   'charge',
// //   d3.forceManyBody().strength((n: any) => (n.type === 'ip' ? -80 : -25))
// // );

// // // (optional) calm the motion a bit
// // myGraph.d3VelocityDecay(0.3);

//  myGraph.d3Force(
//       'collide',
//       d3.forceCollide()
//         .radius((n: any) => {
//           if (n.type === 'software') return 16;                 // children
//           if (n.type === 'os' || n.type === 'hardware') return 18;
//           return 22;                                            // IP / core
//         })
//         .iterations(2)
//     );

//     // 2) keep child links at a nice halo distance from the parent
//     const linkForce: any = myGraph.d3Force('link'); // provided by force-graph
//     if (linkForce) {
//       linkForce
//         .distance((l: any) => (l.hidden ? 56 : 140))   // hidden==child link
//         .strength((l: any) => (l.hidden ? 1.0 : 0.2)); // strong child, soft core
//     }

//     // 3) gentle repulsion (prevents clumps)
//     myGraph.d3Force(
//       'charge',
//       d3.forceManyBody().strength((n: any) => (n.type === 'ip' ? -80 : -25))
//     );

//     // smooth motion
//     myGraph.d3VelocityDecay(0.3);

//     // ---- Events (also standalone calls; no leading dot) ----
//     myGraph.onNodeClick((node: NodeObject) => {
//       this.showSidebar = true;
//       this.nodeDetails = node;
//     });

//     myGraph.d3Force('center', null);
//     myGraph.onEngineStop(() => myGraph.zoomToFit(200));

//       //----------TO DO-----------
//       // .onNodeClick((node) => {
//       //   this.showSidebar = true;
//       //   this.nodeDetails = node;
//       // });
//     // myGraph.d3Force('center', null);
//     // myGraph.onEngineStop(() => myGraph.zoomToFit(200));
//   }

createForceGraph(graphData: GraphData) {
  // was: const myGraph = ForceGraph();
  this.fg = ForceGraph();

  this.fg(document.getElementById('graph') as HTMLElement)
    .width((document.getElementById('graph') as HTMLElement).offsetWidth - 100)
    .height(window.innerHeight - 80)
    .nodeRelSize(5)
    .backgroundColor(this.noir.bg)
    .linkColor(() => this.rgba(this.noir.cyan, 0.18))
    .linkWidth(0.7)
    // .linkDirectionalParticles(2)
    .linkDirectionalParticles((l: any) => (l.hidden ? 0 : 2))

    .linkDirectionalParticleWidth(1.4)
    .linkDirectionalParticleSpeed(() => 0.004)
    .linkDirectionalParticleColor(() => this.rgba(this.noir.cyan, 0.55))

    .nodeCanvasObject((node: NodeObject, ctx: { save: () => void; beginPath: () => void; arc: (arg0: number, arg1: number, arg2: number, arg3: number, arg4: number) => void; fillStyle: string; shadowColor: string; shadowBlur: number; fill: () => void; lineWidth: number; strokeStyle: string; stroke: () => void; restore: () => void; drawImage: (arg0: HTMLImageElement, arg1: number, arg2: number, arg3: number, arg4: number) => void; }) => {
      const size =
        node.type === 'ip' ? 14 :
        (node.type === 'os' || node.type === 'hardware') ? 11 : 9;

      const x = (node.x ?? 0);
      const y = (node.y ?? 0);
      const color = this.nodeNoirColor(node);

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, size * 0.95, 0, Math.PI * 2);
      ctx.fillStyle = this.rgba(color, 0.10);
      ctx.shadowColor = this.rgba(color, 0.25);
      ctx.shadowBlur = 10;
      ctx.fill();

      ctx.lineWidth = 1;
      ctx.strokeStyle = this.rgba(color, 0.35);
      ctx.stroke();
      ctx.restore();

      const img = node.img as HTMLImageElement | undefined;
      if (!img || !img.complete || img.naturalWidth === 0) {
        ctx.beginPath();
        ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = this.noir.white;
        ctx.fill();
        return;
      }
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    })

    .nodeAutoColorBy('label')
    .nodeLabel((node: NodeObject) =>
      ` ${node.label}  ${node.port ? '<br/> Port - ' + node.port : ''}  ${node.mac ? '<br/> MAC - ' + node.mac : ''} `
    )
    .graphData(graphData);

  // forces (unchanged)
  this.fg.d3Force(
    'collide',
    d3.forceCollide()
      .radius((n: any) => {
        if (n.type === 'software') return 16;
        if (n.type === 'os' || n.type === 'hardware') return 18;
        return 22;
      })
      .iterations(2)
  );

  const linkForce: any = this.fg.d3Force('link');
  if (linkForce) {
    linkForce
      .distance((l: any) => (l.hidden ? 56 : 140))
      .strength((l: any) => (l.hidden ? 1.0 : 0.2));
  }

  this.fg.d3Force(
    'charge',
    d3.forceManyBody().strength((n: any) => (n.type === 'ip' ? -80 : -25))
  );
  this.fg.d3VelocityDecay(0.3);

  // --- NEW: toggle expand/collapse on parent click ---
  this.fg.onNodeClick((node: NodeObject) => {
    this.showSidebar = true;
    this.nodeDetails = node;

    if (node.type === 'ip') {
      const pid = String(node.id);
      if (this.expandedParents.has(pid)) {
        this.collapseParent(pid);
      } else {
        this.expandParent(pid);
      }
    }
  });

  this.fg.d3Force('center', null);
  this.fg.onEngineStop(() => this.fg.zoomToFit(200));
}

// private refreshGraph() {
//   // pass new array refs so force-graph re-diffs properly
//   this.fg.graphData({
//     nodes: [...this.visibleGraph.nodes],
//     links: [...this.visibleGraph.links]
//   });
// }

private refreshGraph() {
  // send fresh clones with id-only endpoints so force-graph can't
  // mutate our stored visibleGraph.links
  const nodes = [...this.visibleGraph.nodes];
  const links = this.visibleGraph.links.map((l: any) => ({
    ...l,
    source: this.endId(l.source),
    target: this.endId(l.target)
  }));

  this.fg.graphData({ nodes, links });
}


// private expandParent(pid: string) {
//   const group = this.childrenMap.get(pid);
//   if (!group) return;

//   const existing = new Set(this.visibleGraph.nodes.map(n => n.id));
//   group.nodes.forEach(n => {
//     if (!existing.has(n.id)) this.visibleGraph.nodes.push(n);
//   });

//   // add the child links (source is the parent, target is the child id)
//   const linkExists = new Set(this.visibleGraph.links.map(l => `${(l as any).source}->${(l as any).target}`));
//   group.links.forEach(l => {
//     const key = `${(l as any).source}->${(l as any).target}`;
//     if (!linkExists.has(key)) this.visibleGraph.links.push({ ...l });
//   });

//   this.expandedParents.add(pid);
//   this.refreshGraph();
// }

// private collapseParent(pid: string) {
//   const group = this.childrenMap.get(pid);
//   if (!group) return;

//   // remove child nodes
//   const childIds = new Set(group.nodes.map(n => n.id));
//   this.visibleGraph.nodes = this.visibleGraph.nodes.filter(n => !childIds.has(n.id));

//   // remove child links (parent -> those children)
//   this.visibleGraph.links = this.visibleGraph.links.filter(l => {
//     const src = (l as any).source;
//     const tgt = (l as any).target;
//     return !((l as any).hidden && src === pid && childIds.has(tgt));
//   });

//   this.expandedParents.delete(pid);
//   this.refreshGraph();
// }


private expandParent(pid: string) {
  const group = this.childrenMap.get(pid);
  if (!group) return;

  // add child nodes if missing
  const existing = new Set(this.visibleGraph.nodes.map(n => String(n.id)));
  group.nodes.forEach(n => {
    if (!existing.has(String(n.id))) this.visibleGraph.nodes.push(n);
  });

  // add child links (store as id-only)
  const linkExists = new Set(
    this.visibleGraph.links.map((l: any) =>
      `${this.endId(l.source)}->${this.endId(l.target)}`
    )
  );
  group.links.forEach((l: any) => {
    const s = this.endId(l.source);
    const t = this.endId(l.target);
    const key = `${s}->${t}`;
    if (!linkExists.has(key)) {
      this.visibleGraph.links.push({ source: s, target: t, hidden: !!l.hidden });
    }
  });

  this.expandedParents.add(pid);
  this.refreshGraph();
}

private collapseParent(pid: string) {
  const group = this.childrenMap.get(pid);
  if (!group) return;

  // remove child nodes
  const childIds = new Set(group.nodes.map(n => String(n.id)));
  this.visibleGraph.nodes = this.visibleGraph.nodes.filter(
    n => !childIds.has(String(n.id))
  );

  // remove ONLY the hidden parent->child links (handle object or id)
  this.visibleGraph.links = this.visibleGraph.links.filter((l: any) => {
    const s = this.endId(l.source);
    const t = this.endId(l.target);
    return !((l.hidden === true) && s === pid && childIds.has(t));
  });

  this.expandedParents.delete(pid);
  this.refreshGraph();
}


  private getSoftwares(rec: JsonData, side: 'src' | 'dest'): string[] {
  const arr = side === 'src' ? rec.srcAssetSoftwares : rec.destAssetSoftwares;
  const single = side === 'src' ? rec.srcAssetSoftware : rec.destAssetSoftware;
  const list = (arr && arr.length ? arr : [single]).filter(Boolean);
  return list.slice(0, 10); // guarantee max 10
}

  closeNodeDetails() {
    this.nodeDetails = null;
  }

  // getImage(type: string) {
  //   const img = new Image();
  //   img.src = `./assets/icons/${type}.svg`;
  //   return img;
  // }

  // Cache images and always fall back to a valid icon
private imgCache = new Map<string, HTMLImageElement>();

getImage(type: string) {
  const key = (type || 'default').trim();
  if (this.imgCache.has(key)) return this.imgCache.get(key)!;

  const img = new Image();
  // use app-root-relative path (works under any route)
  img.src = `assets/icons/${key}.svg`;

  // if the specific icon fails, fall back to a guaranteed asset
  img.onerror = () => { img.src = 'assets/icons/default.svg'; };

  this.imgCache.set(key, img);
  return img;
}

// ===== Muted cyber-noir palette & helpers =====
private readonly noir = {
  bg: '#0b0d14',    // deep gray-blue
  cyan: '#39c6d6',  // desaturated teal
  blue: '#2aa0c3',  // muted aqua
  pink: '#c95aa6',  // muted magenta
  purple: '#8a6ccf',// soft violet
  green: '#78c49a', // muted green
  yellow: '#dccf6b',// soft amber
  white: '#e6eef7'  // light text
};

private rgba(hex: string, alpha: number) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

private nodeNoirColor(node: NodeObject): string {
  // deliberate, minimal mapping
  if (node.type === 'ip')       return this.noir.blue;   // core nodes
  if (node.type === 'os')       return this.noir.purple;
  if (node.type === 'hardware') return this.noir.green;
  if (node.type === 'software') {
    const label = (node.label || '').toString();
    if (/slack/i.test(label))  return this.noir.pink;
    if (/chrome/i.test(label)) return this.noir.green;
    if (/zoom/i.test(label))   return this.noir.cyan;
    if (/teams/i.test(label))  return this.noir.purple;
    return this.noir.yellow;   // default software
  }
  return this.noir.cyan;
}


// ===== Neon palette & helpers =====
private readonly neon = {
  bg: '#0a0f1e',
  cyan: '#00f7ff',
  blue: '#00baff',
  pink: '#ff2bd6',
  purple: '#a855f7',
  green: '#39ff14',
  orange: '#ff7b00',
  yellow: '#ffe700',
  white: '#e6f3ff'
};

// private rgba(hex: string, alpha: number) {
//   const h = hex.replace('#', '');
//   const bigint = parseInt(h, 16);
//   const r = (bigint >> 16) & 255;
//   const g = (bigint >> 8) & 255;
//   const b = bigint & 255;
//   return `rgba(${r}, ${g}, ${b}, ${alpha})`;
// }

private nodeNeonColor(node: NodeObject): string {
  if (node.type === 'ip') return this.neon.blue;
  if (node.type === 'os') return this.neon.purple;
  if (node.type === 'hardware') return this.neon.green;

  if (node.type === 'software') {
    const label = (node.label || '').toString();
    if (/slack/i.test(label)) return this.neon.pink;
    if (/chrome/i.test(label)) return this.neon.green;
    if (/zoom/i.test(label)) return this.neon.cyan;
    if (/teams/i.test(label)) return this.neon.purple;
    return this.neon.yellow; // default for other software
  }
  return this.neon.cyan;
}

private tintedCache = new Map<string, HTMLCanvasElement>();

private tintIcon(img: HTMLImageElement, colorHex: string, size: number): HTMLCanvasElement {
  const key = `${img.src}::${colorHex}::${size}`;
  const cached = this.tintedCache.get(key);
  if (cached) return cached;

  const buf = document.createElement('canvas');
  buf.width = size;
  buf.height = size;

  const bctx = buf.getContext('2d')!;
  // draw the original icon
  bctx.drawImage(img, 0, 0, size, size);

  // tint ON the icon alpha only
  bctx.globalCompositeOperation = 'source-atop';
  bctx.fillStyle = this.rgba(colorHex, 0.85);    // strong neon tint, keep some detail
  bctx.fillRect(0, 0, size, size);

  // optional punch-up for neon: a soft inner glow
  bctx.globalCompositeOperation = 'lighter';
  bctx.shadowColor = colorHex;
  bctx.shadowBlur = 8;
  bctx.drawImage(buf, 0, 0); // re-draw to create a subtle glow

  this.tintedCache.set(key, buf);
  return buf;
}



  // private extractFilters(data: JsonData[]): void {
  //   const osSet = new Set<string>();
  //   const hardwareSet = new Set<string>();
  //   const softwareSet = new Set<string>();

  //   data.forEach((record) => {
  //     osSet.add(record.srcAssetOS);
  //     osSet.add(record.destAssetOS);
  //     hardwareSet.add(record.srcAssetHardware);
  //     hardwareSet.add(record.destAssetHardware);
  //     softwareSet.add(record.srcAssetSoftware);
  //     softwareSet.add(record.destAssetSoftware);
  //   });

  //   this.osTypes = Array.from(osSet);
  //   this.hardwareTypes = Array.from(hardwareSet);
  //   this.softwareTypes = Array.from(softwareSet);
  // }

//   private extractFilters(data: JsonData[]): void {
//   const osSet = new Set<string>();
//   const hardwareSet = new Set<string>();
//   const softwareSet = new Set<string>();

//   data.forEach((r) => {
//     osSet.add(r.srcAssetOS); osSet.add(r.destAssetOS);
//     hardwareSet.add(r.srcAssetHardware); hardwareSet.add(r.destAssetHardware);

//     // NEW: include arrays (fallback to single)
//     this.getSoftwares(r, 'src').forEach(s => softwareSet.add(s));
//     this.getSoftwares(r, 'dest').forEach(s => softwareSet.add(s));
//   });

//   this.osTypes = Array.from(osSet);
//   this.hardwareTypes = Array.from(hardwareSet);
//   this.softwareTypes = Array.from(softwareSet);
// }

private extractFilters(data: JsonData[]): void {
  const osSet = new Set<string>();
  const hardwareSet = new Set<string>();
  const softwareSet = new Set<string>();

  data.forEach((r) => {
    osSet.add(r.srcAssetOS); osSet.add(r.destAssetOS);
    hardwareSet.add(r.srcAssetHardware); hardwareSet.add(r.destAssetHardware);

    // NEW: include arrays (fallback to single)
    this.getSoftwares(r, 'src').forEach(s => softwareSet.add(s));
    this.getSoftwares(r, 'dest').forEach(s => softwareSet.add(s));
  });

  this.osTypes = Array.from(osSet);
  this.hardwareTypes = Array.from(hardwareSet);
  this.softwareTypes = Array.from(softwareSet);
}


private addSoftwareChildren(
  ip: string,
  softwares: string[],
  nodes: any[],
  links: any[]
) {
  softwares.forEach((sw, idx) => {
    nodes.push({
      id: `${ip}-software-${idx}`,
      label: sw,
      type: 'software',
      parent: ip,
      hidden: true,
      // img: this.getImage('software') // use a generic software icon
      img: this.getImage(sw) // use the app name as the icon key, like before

    });
    links.push({ source: ip, target: `${ip}-software-${idx}`, hidden: true });
  });
}


  // private createGraph(data: JsonData[]): void {
  //   const nodes: any[] = [];
  //   const links: any[] = [];
  //   const nodeSet = new Set<string>();

  //   data.forEach((record) => {
  //     if (!nodeSet.has(record.sourceIP)) {
  //       nodes.push({
  //         id: record.sourceIP,
  //         label: record.sourceIP,
  //         type: 'ip',
  //         port: record.sourcePort,
  //         mac: record.sourceMACAddress,
  //         resolvedName: record.sourceResolvedName,
  //         timeStamp: record.timeStamp,
  //         img: this.getImage(
  //           record.sourceIP === '192.168.20.113' ? 'Firewall' : 'comp'
  //         ),
  //       });
  //       nodes.push({
  //         id: `${record.sourceIP}-os`,
  //         label: record.srcAssetOS,
  //         type: 'os',
  //         parent: record.sourceIP,
  //         hidden: true,
  //         img: this.getImage(
  //           record.srcAssetOS == 'Windows 10'
  //             ? record.srcAssetOS
  //             : 'colored-comp'
  //         ),
  //       });
  //       nodes.push({
  //         id: `${record.sourceIP}-hardware`,
  //         label: record.srcAssetHardware,
  //         type: 'hardware',
  //         parent: record.sourceIP,
  //         hidden: true,
  //         img: this.getImage('computer_white'),
  //       });
  //       nodes.push({
  //         id: `${record.sourceIP}-software`,
  //         label: record.srcAssetSoftware,
  //         type: 'software',
  //         parent: record.sourceIP,
  //         hidden: true,
  //         img: this.getImage(record.srcAssetSoftware),
  //       });
  //       nodeSet.add(record.sourceIP);
  //     }
  //     if (!nodeSet.has(record.destinationIP)) {
  //       nodes.push({
  //         id: record.destinationIP,
  //         label: record.destinationIP,
  //         type: 'ip',
  //         port: record.destinationPort,
  //         mac: record.destinationMACAddress,
  //         resolvedName: record.destinationResolvedName,
  //         timeStamp: record.timeStamp,
  //         img: this.getImage(
  //           record.destinationIP === '192.168.20.113'
  //             ? 'Firewall'
  //             : 'computer_white'
  //         ),
  //       });
  //       nodes.push({
  //         id: `${record.destinationIP}-os`,
  //         label: record.destAssetOS,
  //         type: 'os',
  //         parent: record.destinationIP,
  //         hidden: true,
  //         img: this.getImage(
  //           record.destAssetOS == 'Windows 10'
  //             ? record.destAssetOS
  //             : 'colored-comp'
  //         ),
  //       });
  //       nodes.push({
  //         id: `${record.destinationIP}-hardware`,
  //         label: record.destAssetHardware,
  //         type: 'hardware',
  //         parent: record.destinationIP,
  //         hidden: true,
  //         img: this.getImage(
  //           record.destAssetHardware == 'Windows 10'
  //             ? record.destAssetHardware
  //             : 'colored-comp'
  //         ),
  //       });
  //       nodes.push({
  //         id: `${record.destinationIP}-software`,
  //         label: record.destAssetSoftware,
  //         type: 'software',
  //         parent: record.destinationIP,
  //         hidden: true,
  //         img: this.getImage(record.destAssetSoftware),
  //       });
  //       nodeSet.add(record.destinationIP);
  //     }
  //     links.push({
  //       source: record.sourceIP,
  //       target: record.destinationIP,
  //       label: `${record.protocol} (${record.timeStamp})`,
  //     });
  //     links.push({
  //       source: record.sourceIP,
  //       target: `${record.sourceIP}-os`,
  //       hidden: true,
  //     });
  //     links.push({
  //       source: record.sourceIP,
  //       target: `${record.sourceIP}-hardware`,
  //       hidden: true,
  //     });
  //     links.push({
  //       source: record.sourceIP,
  //       target: `${record.sourceIP}-software`,
  //       hidden: true,
  //     });
  //     links.push({
  //       source: record.destinationIP,
  //       target: `${record.destinationIP}-os`,
  //       hidden: true,
  //     });
  //     links.push({
  //       source: record.destinationIP,
  //       target: `${record.destinationIP}-hardware`,
  //       hidden: true,
  //     });
  //     links.push({
  //       source: record.destinationIP,
  //       target: `${record.destinationIP}-software`,
  //       hidden: true,
  //     });
  //   });

  //   this.createForceGraph({ nodes: nodes, links: links });
  // }

//   private createGraph(data: JsonData[]): void {
//   const nodes: any[] = [];
//   const links: any[] = [];
//   const nodeSet = new Set<string>();

//   data.forEach((record) => {
//     // --- SOURCE IP BLOCK ---
//     if (!nodeSet.has(record.sourceIP)) {
//       // IP node
//       nodes.push({
//         id: record.sourceIP,
//         label: record.sourceIP,
//         type: 'ip',
//         port: record.sourcePort,
//         mac: record.sourceMACAddress,
//         resolvedName: record.sourceResolvedName,
//         timeStamp: record.timeStamp,
//         img: this.getImage(
//           record.sourceIP === '192.168.20.113' ? 'Firewall' : 'comp'
//         ),
//       });

//       // OS + Hardware children
//       nodes.push({
//         id: `${record.sourceIP}-os`,
//         label: record.srcAssetOS,
//         type: 'os',
//         parent: record.sourceIP,
//         hidden: true,
//         img: this.getImage(
//           record.srcAssetOS == 'Windows 10' ? record.srcAssetOS : 'colored-comp'
//         ),
//       });
//       nodes.push({
//         id: `${record.sourceIP}-hardware`,
//         label: record.srcAssetHardware,
//         type: 'hardware',
//         parent: record.sourceIP,
//         hidden: true,
//         img: this.getImage('computer_white'),
//       });

//       // ✅ TEN software children (instead of single)
//       this.addSoftwareChildren(
//         record.sourceIP,
//         this.getSoftwares(record, 'src'),
//         nodes,
//         links
//       );

//       nodeSet.add(record.sourceIP);
//     }

//     // --- DESTINATION IP BLOCK ---
//     if (!nodeSet.has(record.destinationIP)) {
//       // IP node
//       nodes.push({
//         id: record.destinationIP,
//         label: record.destinationIP,
//         type: 'ip',
//         port: record.destinationPort,
//         mac: record.destinationMACAddress,
//         resolvedName: record.destinationResolvedName,
//         timeStamp: record.timeStamp,
//         img: this.getImage(
//           record.destinationIP === '192.168.20.113'
//             ? 'Firewall'
//             : 'computer_white'
//         ),
//       });

//       // OS + Hardware children
//       nodes.push({
//         id: `${record.destinationIP}-os`,
//         label: record.destAssetOS,
//         type: 'os',
//         parent: record.destinationIP,
//         hidden: true,
//         img: this.getImage(
//           record.destAssetOS == 'Windows 10' ? record.destAssetOS : 'colored-comp'
//         ),
//       });
//       nodes.push({
//         id: `${record.destinationIP}-hardware`,
//         label: record.destAssetHardware,
//         type: 'hardware',
//         parent: record.destinationIP,
//         hidden: true,
//         img: this.getImage(
//           record.destAssetHardware == 'Windows 10'
//             ? record.destAssetHardware
//             : 'colored-comp'
//         ),
//       });

//       // ✅ TEN software children (instead of single)
//       this.addSoftwareChildren(
//         record.destinationIP,
//         this.getSoftwares(record, 'dest'),
//         nodes,
//         links
//       );

//       nodeSet.add(record.destinationIP);
//     }

//     // Main connection
//     links.push({
//       source: record.sourceIP,
//       target: record.destinationIP,
//       label: `${record.protocol} (${record.timeStamp})`,
//     });

//     // OS / HW links (kept)
//     links.push({ source: record.sourceIP, target: `${record.sourceIP}-os`, hidden: true });
//     links.push({ source: record.sourceIP, target: `${record.sourceIP}-hardware`, hidden: true });
//     links.push({ source: record.destinationIP, target: `${record.destinationIP}-os`, hidden: true });
//     links.push({ source: record.destinationIP, target: `${record.destinationIP}-hardware`, hidden: true });

//     // ❌ DO NOT add single -software links anymore (they’re replaced by addSoftwareChildren)
//   });

//   this.createForceGraph({ nodes, links });
// }

private createGraph(data: JsonData[]): void {
  // const nodes: any[] = [];
  // const links: any[] = [];

  const nodes: any[] = [];
const links: LinkWithHidden[] = [];

  const nodeSet = new Set<string>();

  data.forEach((record) => {
    // --- SOURCE IP BLOCK ---
    if (!nodeSet.has(record.sourceIP)) {
      nodes.push({
        id: record.sourceIP,
        label: record.sourceIP,
        type: 'ip',
        port: record.sourcePort,
        mac: record.sourceMACAddress,
        resolvedName: record.sourceResolvedName,
        timeStamp: record.timeStamp,
        img: this.getImage(
          record.sourceIP === '192.168.20.113' ? 'Firewall' : 'comp'
        ),
      });

      // OS + Hardware children
      nodes.push({
        id: `${record.sourceIP}-os`,
        label: record.srcAssetOS,
        type: 'os',
        parent: record.sourceIP,
        hidden: true,
        img: this.getImage(
          record.srcAssetOS == 'Windows 10' ? record.srcAssetOS : 'colored-comp'
        ),
      });
      nodes.push({
        id: `${record.sourceIP}-hardware`,
        label: record.srcAssetHardware,
        type: 'hardware',
        parent: record.sourceIP,
        hidden: true,
        img: this.getImage('computer_white'),
      });

      // software children
      this.addSoftwareChildren(
        record.sourceIP,
        this.getSoftwares(record, 'src'),
        nodes,
        links
      );

      nodeSet.add(record.sourceIP);
    }

    // --- DESTINATION IP BLOCK ---
    if (!nodeSet.has(record.destinationIP)) {
      nodes.push({
        id: record.destinationIP,
        label: record.destinationIP,
        type: 'ip',
        port: record.destinationPort,
        mac: record.destinationMACAddress,
        resolvedName: record.destinationResolvedName,
        timeStamp: record.timeStamp,
        img: this.getImage(
          record.destinationIP === '192.168.20.113'
            ? 'Firewall'
            : 'computer_white'
        ),
      });

      nodes.push({
        id: `${record.destinationIP}-os`,
        label: record.destAssetOS,
        type: 'os',
        parent: record.destinationIP,
        hidden: true,
        img: this.getImage(
          record.destAssetOS == 'Windows 10' ? record.destAssetOS : 'colored-comp'
        ),
      });
      nodes.push({
        id: `${record.destinationIP}-hardware`,
        label: record.destAssetHardware,
        type: 'hardware',
        parent: record.destinationIP,
        hidden: true,
        img: this.getImage(
          record.destAssetHardware == 'Windows 10'
            ? record.destAssetHardware
            : 'colored-comp'
        ),
      });

      this.addSoftwareChildren(
        record.destinationIP,
        this.getSoftwares(record, 'dest'),
        nodes,
        links
      );

      nodeSet.add(record.destinationIP);
    }

    // main connection (parent-to-parent)
    links.push({
      source: record.sourceIP,
      target: record.destinationIP,
      label: `${record.protocol} (${record.timeStamp})`,
    });

    // child (hidden) links
    links.push({ source: record.sourceIP,      target: `${record.sourceIP}-os`,         hidden: true });
    links.push({ source: record.sourceIP,      target: `${record.sourceIP}-hardware`,   hidden: true });
    links.push({ source: record.destinationIP, target: `${record.destinationIP}-os`,    hidden: true });
    links.push({ source: record.destinationIP, target: `${record.destinationIP}-hardware`, hidden: true });
  });

  // ---- NEW: keep a copy of the full graph ----
  this.fullGraph = { nodes, links };

  // ---- NEW: derive children for each parent (by 'parent' property) ----
  this.childrenMap.clear();
  // const parentIds = nodes.filter(n => n.type === 'ip').map(n => String(n.id));
  // parentIds.forEach(pid => {
  //   const childNodes = nodes.filter(n => n.parent === pid);
  //   const childLinks = links.filter(l => (l as any).hidden && (l as any).source === pid);
  //   this.childrenMap.set(pid, { nodes: childNodes, links: childLinks });
  // });

  const parentIds = nodes.filter(n => n.type === 'ip').map(n => String(n.id));
parentIds.forEach(pid => {
  const childNodes = nodes.filter(n => n.parent === pid);
  const childLinks = links.filter(l => l.hidden && this.endId(l.source) === pid);
  this.childrenMap.set(pid, { nodes: childNodes, links: childLinks });
});

  // ---- NEW: initial visible graph = parents only + parent-to-parent links ----
  this.expandedParents.clear();
  this.visibleGraph = {
    nodes: nodes.filter(n => n.type === 'ip'),
    links: links.filter(l => !(l as any).hidden)
  };

  // render only the visible subset
  this.createForceGraph(this.visibleGraph);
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
      // const matchesSoftware =
      //   this.selectedSoftware === 'None' ||
      //   record.srcAssetSoftware === this.selectedSoftware ||
      //   record.destAssetSoftware === this.selectedSoftware;
      const srcSofts = this.getSoftwares(record, 'src');
const destSofts = this.getSoftwares(record, 'dest');

const matchesSoftware =
  this.selectedSoftware === 'None' ||
  srcSofts.includes(this.selectedSoftware) ||
  destSofts.includes(this.selectedSoftware);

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

    this.createGraph(filteredData);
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




  exportToExcel() {
    if (!this.data || this.data.length === 0) {
      console.warn('No data available to export.');
      return;
    }
  
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Network Data');
  
    let rowIndex = 1; // Track the current row
  
    // Explicitly define the accumulator type
    const uniqueIPs: Record<string, boolean> = this.data.reduce((acc: Record<string, boolean>, record) => {
      acc[record.sourceIP] = true;
      return acc;
    }, {});
  
    Object.keys(uniqueIPs).forEach(ip => {
      // Add section header (IP Address)
      const ipRow = worksheet.getRow(rowIndex++);
      ipRow.getCell(1).value = `IP Address: ${ip}`;
      ipRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ipRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0070C0' } // Blue background
      };
  
      // Add column headers
      const headers = [
        'Destination IP', 'Protocol', 'Source MAC', 'Destination MAC', 
        'Source Port', 'Destination Port', 'Source OS', 'Source Software', 
        'Source Hardware', 'Destination OS', 'Destination Software', 
        'Destination Hardware', 'Timestamp'
      ];
  
      worksheet.addRow(headers).eachCell(cell => {
        cell.font = { bold: true };
      });
  
      // Filter data for the current sourceIP and add rows
      this.data.filter(record => record.sourceIP === ip).forEach(entry => {
        // worksheet.addRow([
        //   entry.destinationIP, entry.protocol, entry.sourceMACAddress, 
        //   entry.destinationMACAddress, entry.sourcePort, entry.destinationPort, 
        //   entry.srcAssetOS, entry.srcAssetSoftware, entry.srcAssetHardware, 
        //   entry.destAssetOS, entry.destAssetSoftware, entry.destAssetHardware, 
        //   entry.timeStamp
        // ]);

        worksheet.addRow([
  entry.destinationIP, entry.protocol, entry.sourceMACAddress,
  entry.destinationMACAddress, entry.sourcePort, entry.destinationPort,
  entry.srcAssetOS, this.getSoftCsv(entry, 'src'), entry.srcAssetHardware,
  entry.destAssetOS, this.getSoftCsv(entry, 'dest'), entry.destAssetHardware,
  entry.timeStamp
]);

      });
  
      // Add an empty row for separation
      worksheet.addRow([]);
      rowIndex += 2;
    });
  
    // Generate and download Excel file
    workbook.xlsx.writeBuffer().then((buffer) => {
      const dataBlob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(dataBlob, `NetworkData_${new Date().toISOString()}.xlsx`);
    });
  }


  toggleDropdown() {
    this.dropdownVisible = !this.dropdownVisible;
  }

  exportToPDF() {
    if (!this.data || this.data.length === 0) {
      console.warn("No data available to export.");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Network Asset Report", 14, 10);

    let yPos = 20;

    const columns = [
      "Destination IP",
      "Protocol",
      "Source MAC",
      "Destination MAC",
      "Source Port",
      "Destination Port",
      "Source OS",
      "Source Software",
      "Source Hardware",
      "Destination OS",
      "Destination Software",
      "Destination Hardware",
      "Timestamp",
    ];

    Object.keys(this.data.reduce((acc: Record<string, boolean>, record) => {
      acc[record.sourceIP] = true;
      return acc;
    }, {} as Record<string, boolean>)).forEach((ip) => {
      doc.setFontSize(10);
      doc.text(`IP Address: ${ip}`, 14, yPos);
      yPos += 6;

      const tableData = this.data
        .filter(record => record.sourceIP === ip)
        // .map(entry => [
        //   entry.destinationIP,
        //   entry.protocol,
        //   entry.sourceMACAddress,
        //   entry.destinationMACAddress,
        //   entry.sourcePort.toString(),
        //   entry.destinationPort.toString(),
        //   entry.srcAssetOS,
        //   entry.srcAssetSoftware,
        //   entry.srcAssetHardware,
        //   entry.destAssetOS,
        //   entry.destAssetSoftware,
        //   entry.destAssetHardware,
        //   entry.timeStamp
        // ]);
        .map(entry => [
  entry.destinationIP,
  entry.protocol,
  entry.sourceMACAddress,
  entry.destinationMACAddress,
  String(entry.sourcePort),
  String(entry.destinationPort),
  entry.srcAssetOS,
  this.getSoftCsv(entry, 'src'),
  entry.srcAssetHardware,
  entry.destAssetOS,
  this.getSoftCsv(entry, 'dest'),
  entry.destAssetHardware,
  entry.timeStamp
])

        autoTable(doc, {
          startY: yPos,
          head: [['Index', ...columns]], 
          body: tableData.map((row, index) => [index + 1, ...row]), 
          theme: 'striped',
          styles: { fontSize: 8 },
          margin: { left: 14, right: 14 }
        });
        

      yPos = (doc as any).lastAutoTable?.finalY + 10 || yPos + 10;
    });

    doc.save(`NetworkData_${new Date().toISOString()}.pdf`);
  }


  private getSoftCsv(rec: JsonData, side: 'src' | 'dest'): string {
  return this.getSoftwares(rec, side).join(', ');
}

// turn a link end (id OR node object) into the id string
private endId(end: any): string {
  return typeof end === 'object' && end !== null ? String(end.id) : String(end);
}


  
}
