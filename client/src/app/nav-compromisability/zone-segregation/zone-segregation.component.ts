

import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-zone-segregation',
  templateUrl: './zone-segregation.component.html',
  styleUrls: ['./zone-segregation.component.scss'],
})
export class ZoneSegregationComponent implements OnInit, AfterViewInit {
  @ViewChild('heatmapContainer', { static: false }) heatmapContainer!: ElementRef;
  dynamicIPs: { ip: string; zone: string; severity: string; score: number }[] = [];
  sidebarData: { zone: string; ips: string[] }[] = [];
  // isSidebarCollapsed = false; // State to track whether the sidebar is collapsed
  isSidebarOpen: boolean = true;
  @ViewChild('container', { static: false }) container!: ElementRef;

  private gridSize = 90; 
  private gridSpacing = 1.5;
  private riskData: number[][] = [];
  AdjacentTypes: { x: number; z: number; height: number }[] = [
    { x: 65, z: 20, height: 0 }, //AssetReachability - Adjacent
    { x: 65, z: 40, height: 0 },
    { x: 65, z: 60, height: 0 },
  ]
  InternetTypes: { x: number; z: number; height: number }[] = [
    { x: 50, z: 20, height: 0 }, //AssetReachability - Internet
    { x: 50, z: 35, height: 0 },
    { x: 50, z: 50, height: 0 },
    { x: 50, z: 60, height: 0 },
  ]
  IntranetTypes: { x: number; z: number; height: number }[] = [
    { x: 35, z: 20, height: 0 }, //AssetReachability - Intranet
    { x: 35, z: 30, height: 0 },
    { x: 35, z: 40, height: 0 },
    { x: 35, z: 50, height: 0 },
    { x: 35, z: 60, height: 0 },
    { x: 35, z: 70, height: 0 },
  ]
  PhysicalTypes: { x: number; z: number; height: number }[] = [
    { x: 20, z: 5, height: 0 }, //AssetReachability - Physical
    { x: 20, z: 15, height: 0 },
    { x: 20, z: 25, height: 0 },
    { x: 20, z: 35, height: 0 },
    { x: 20, z: 45, height: 0 },
    { x: 20, z: 55, height: 0 },
    { x: 20, z: 65, height: 0 },
    { x: 20, z: 75, height: 0 },
    { x: 20, z: 85, height: 0 },
  ]

  incomingPeakData: { x: number; z: number; height: number }[] = [];

  zoneBoundaries: { [key: string]: { xMin: number; xMax: number; zMin: number; zMax: number } } = {
    'Internet Exposed': { xMin: -200, xMax: 0, zMin: -200, zMax: 0 },
    'Internal Network': { xMin: 0, xMax: 200, zMin: -200, zMax: 0 },
    'Backoffice Exposed': { xMin: -200, xMax: 0, zMin: 0, zMax: 200 },
    'Physical Network': { xMin: 0, xMax: 200, zMin: 0, zMax: 200 },
  };


  constructor(private commonService: CommonService, private loaderService: LoaderService) {}



  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  ngOnInit(): void {
    this.fetchIPData();
  }

  
  fetchIPData() {
    // this.loaderService.show();
    this.commonService
      .commonHttpMethod('GET', 'scannedHostsReachability', false, { zoneId: 1, scannerId: 1 })
      .subscribe(
        (res: any) => {
          if (res?.success && res.payload) {
            //AssetReachability - Adjacent
            const adjacentData = res.payload.find(
              (d: { AssetReachability: string; }) => d.AssetReachability === 'Adjacent'
            );
            if (adjacentData) {
              // Map through AdjacentTypes and add IP addresses & scores
              this.AdjacentTypes = this.AdjacentTypes.map((point, index) => ({
                ...point,
                ipAddress: adjacentData.IpList[index]?.IpAddress || 'N/A',
                height: adjacentData.IpList[index]?.Score || 'N/A',
              }));
            }
            //AssetReachability - Internet
            const internetData = res.payload.find(
              (d: { AssetReachability: string; }) => d.AssetReachability === 'Internet'
            );
            if (adjacentData) {
              // Map through AdjacentTypes and add IP addresses & scores
              this.InternetTypes = this.InternetTypes.map((point, index) => ({
                ...point,
                ipAddress: internetData.IpList[index]?.IpAddress || 'N/A',
                height: internetData.IpList[index]?.Score || 'N/A',
              }));
            }
            //AssetReachability - Intranet
            const intranetData = res.payload.find(
              (d: { AssetReachability: string; }) => d.AssetReachability === 'Intranet'
            );
            if (adjacentData) {
              // Map through AdjacentTypes and add IP addresses & scores
              this.IntranetTypes = this.IntranetTypes.map((point, index) => ({
                ...point,
                ipAddress: intranetData.IpList[index]?.IpAddress || 'N/A',
                height: intranetData.IpList[index]?.Score || 'N/A',
              }));
            }

            //AssetReachability - Physical
            const physicalData = res.payload.find(
              (d: { AssetReachability: string; }) => d.AssetReachability === 'Physical'
            );
            if (adjacentData) {
              // Map through AdjacentTypes and add IP addresses & scores
              this.PhysicalTypes = this.PhysicalTypes.map((point, index) => ({
                ...point,
                ipAddress: physicalData.IpList[index]?.IpAddress || 'N/A',
                height: physicalData.IpList[index]?.Score || 'N/A',
              }));
            }

            this.incomingPeakData = [
              ...this.AdjacentTypes,
              ...this.InternetTypes,
              ...this.IntranetTypes,
              ...this.PhysicalTypes    
            ]
          }
          this.generateRiskData(this.incomingPeakData);
          this.init3DChart();
          this.loaderService.hide();
        },
        (err) => {
          console.error('Error fetching IP data from API: ', err);
          this.loaderService.hide();
        }
      );
  }

  transformAPIData(payload: any) {
    this.dynamicIPs = [];
    const groupedData: { [key: string]: string[] } = {};

    payload.forEach((zone: any) => {
      const zoneName = this.getZoneFromReachability(zone.AssetReachability);
      if (!groupedData[zoneName]) {
        groupedData[zoneName] = [];
      }

      zone.IpList.forEach((ipData: { IpAddress: string; Score: string }) => {
        const severity = this.getSeverityFromScore(parseFloat(ipData.Score));
        this.dynamicIPs.push({
          ip: ipData.IpAddress,
          zone: zoneName,
          severity: severity,
          score: parseFloat(ipData.Score),
        });
        groupedData[zoneName].push(ipData.IpAddress);
      });
    });

    

    this.sidebarData = Object.entries(groupedData).map(([zone, ips]) => ({
      zone,
      ips,
    }));
    

    this.create3DSurfaceChart();
  }

  getSeverityFromScore(score: number): string {
    if (score > 6.7) return 'critical';
    else if (score > 5) return 'high';
    else if (score > 4) return 'medium';
    else return 'low';
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical':
        return '#D32F2F';
      case 'high':
        return '#FFA000';
      case 'medium':
        return '#FBC02D';
      case 'low':
        return '#388E3C';
      default:
        return '#FFFFFF';
    }
  }

  getZoneFromReachability(assetReachability: string): string {
    switch (assetReachability) {
      case 'Internet':
        return 'Internet Exposed';
      case 'Intranet':
        return 'Internal Network';
      case 'Adjacent':
        return 'Backoffice Exposed';
      case 'Physical':
        return 'Physical Network';
      default:
        return 'Unknown Zone';
    }
  }

  focusOnIP(ip: string) {
    const targetIP = this.dynamicIPs.find((data) => data.ip === ip);
    if (targetIP) {
      const boundary = this.zoneBoundaries[targetIP.zone];
      const centerX = (boundary.xMin + boundary.xMax) / 2;
      const centerZ = (boundary.zMin + boundary.zMax) / 2;
  
      // Adjust camera position to focus on the selected IP
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.set(centerX, 150, centerZ + 50); // Adjust height and distance as needed
      camera.lookAt(centerX, 0, centerZ);
    }
  }
  

  

  create3DSurfaceChart() {
    const container = this.heatmapContainer.nativeElement;
    container.innerHTML = ''; // Clear previous render if any
  
    const scene = new THREE.Scene();
    scene.background = null;
  
    // Default camera position focusing on "Internal Network"
    const internalNetworkBounds = this.zoneBoundaries['Internal Network'];
    const centerX = (internalNetworkBounds.xMin + internalNetworkBounds.xMax) / 2;
    const centerZ = (internalNetworkBounds.zMin + internalNetworkBounds.zMax) / 2;
  
    const camera = new THREE.PerspectiveCamera(75, container.offsetWidth / container.offsetHeight, 0.1, 1000);
    camera.position.set(centerX, 100, centerZ - 200); // Positioning the camera in front and slightly below Internal Network
    camera.lookAt(centerX, 0, centerZ); // Focus the camera on the center of Internal Network
  
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    container.appendChild(renderer.domElement);
  
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableDamping = true;
  
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(100, 200, 100).normalize();
    scene.add(directionalLight);
  
    // Zone color mapping
    const zoneColors: { [key: string]: THREE.Color } = {
      'Internet Exposed': new THREE.Color(0xADD8E6),
      'Internal Network': new THREE.Color(0x4682B4),
      'Backoffice Exposed': new THREE.Color(0x4169E1),
      'Physical Network': new THREE.Color(0x00008B),
    };
  
    const planeGeometry = new THREE.PlaneGeometry(400, 400, 49, 49);
    planeGeometry.rotateX(-Math.PI / 2);
  
    const position = planeGeometry.attributes['position'];
    const colors = [];
  
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const height = this.getHeightFromData(x, z);
      position.setY(i, height);
  
      let color = new THREE.Color(0x333333);
  
      for (const zoneName in this.zoneBoundaries) {
        const boundary = this.zoneBoundaries[zoneName];
        if (x >= boundary.xMin && x <= boundary.xMax && z >= boundary.zMin && z <= boundary.zMax) {
          color = zoneColors[zoneName];
          break;
        }
      }
  
      colors.push(color.r, color.g, color.b);
    }
  
    planeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      wireframe: true,
    });
  
    const plane = new THREE.Mesh(planeGeometry, material);
    plane.position.set(0, 50, 0); // Adjust the `y` value (50) as needed
scene.add(plane);
    scene.add(plane);
  
    // Place IP icons and labels
    this.dynamicIPs.forEach((ipData) => {
      this.placeIconForIP(scene, ipData);
    });
  
    // Add zone labels
    this.createZoneLabels(scene);
  
    // Animate the scene
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
  }
  

  getHeightFromData(x: number, z: number): number {
    return Math.sin(x * 0.05) * Math.cos(z * 0.05) * 10;
  }


  placeIconForIP(scene: THREE.Scene, ipData: { ip: string; zone: string; severity: string; score: number }) {
    const zoneBoundary = this.zoneBoundaries[ipData.zone];
  
    if (!zoneBoundary) {
      console.error(`Zone boundaries not defined for zone: ${ipData.zone}`);
      return;
    }
  
    const xOffset = zoneBoundary.xMin + Math.random() * (zoneBoundary.xMax - zoneBoundary.xMin);
    const zOffset = zoneBoundary.zMin + Math.random() * (zoneBoundary.zMax - zoneBoundary.zMin);
  
    const peakHeight = this.getHeightFromData(xOffset, zOffset) + 50; // Add the same y-offset as the plane (50)
  
    const color = this.getSeverityColor(ipData.severity);
  
    // Place the icon
    const iconMesh = this.createIconMesh('\uf108', color); // Unicode for computer icon
    iconMesh.position.set(xOffset, peakHeight + 5, zOffset); // Adjust icon height
    scene.add(iconMesh);
  
    // Place the label
    const ipLabel = this.createTextLabel(ipData.ip, color, 50);
    ipLabel.position.set(xOffset, peakHeight + 15, zOffset); // Adjust label height
    scene.add(ipLabel);
  }
  
  


  createIconMesh(icon: string, color: string): THREE.Sprite {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    context.font = '50px FontAwesome';
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(icon, canvas.width / 2, canvas.height / 2);
  
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
  
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
  
    sprite.scale.set(15, 15, 1); // Adjust size as needed
    return sprite;
  }
  


  createTextLabel(text: string, color: string, fontSize: number): THREE.Sprite {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    const padding = fontSize / 3;
  
    canvas.width = (fontSize * text.length) / 1.5 + padding;
    canvas.height = fontSize + padding;
  
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = `${fontSize}px Arial`;
    context.fillStyle = color;
    context.textBaseline = 'middle';
    context.textAlign = 'center';
    context.fillText(text, canvas.width / 2, canvas.height / 2);
  
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
  
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
  
    const scaleFactor = 0.15;
    sprite.scale.set(canvas.width * scaleFactor, canvas.height * scaleFactor, 1);
    return sprite;
  }
  

  createZoneLabels(scene: THREE.Scene) {
    const zoneNames = Object.keys(this.zoneBoundaries);
  
    zoneNames.forEach((zoneName) => {
      const boundary = this.zoneBoundaries[zoneName];
      const centerX = (boundary.xMin + boundary.xMax) / 2;
      const centerZ = (boundary.zMin + boundary.zMax) / 2;
  
      const label = this.createTextLabel(zoneName, '#FFFFFF', 50);
      label.position.set(centerX, this.getHeightFromData(centerX, centerZ) + 70, centerZ); // Add y-offset (70)
      scene.add(label);
    });
  }

  ngAfterViewInit() {
    // this.generateRiskData(this.incomingPeakData);
    // this.init3DChart();
  }

  generateRiskData(incomingPeakData: { x: number; z: number; height: number }[]) {
    for (let x = 0; x < this.gridSize; x++) {
      this.riskData[x] = [];
      for (let z = 0; z < this.gridSize; z++) {
        let height = 1; // Default minimum height
  
        for (let peak of incomingPeakData) {
          let distance = Math.sqrt((x - peak.x) ** 2 + (z - peak.z) ** 2);
          
          // Use a smaller divisor (3 instead of 4 or 6) for sharper peaks
          let peakFactor = Math.exp(-distance / 3) * (peak.height * 5.5); 
  
          height += peakFactor;
        }
  
        // Make peaks more dramatic by clamping height
        height = Math.min(height, 20); // Allow higher peaks for more red areas
  
        this.riskData[x][z] = height;
      }
    }
  }

  init3DChart() {
    const width = this.container.nativeElement.clientWidth;
    const height = this.container.nativeElement.clientHeight;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 500);
    camera.position.set(50, 50, 150);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    this.container.nativeElement.appendChild(renderer.domElement);

    // Controls for Zoom & Movement
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 20;
    controls.maxDistance = 300;

    // Brighter Ambient Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(50, 50, 50);
    scene.add(directionalLight);

    // Add Terrain & Labels
    this.addTerrain(scene);
    this.addGrid(scene);
    this.addLabels(scene);

    // Animation Loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
  }

  addTerrain(scene: THREE.Scene) {
    const geometry = new THREE.PlaneGeometry(
      this.gridSize * this.gridSpacing,
      this.gridSize * this.gridSpacing,
      this.gridSize - 1,
      this.gridSize - 1
    );
    geometry.rotateX(-Math.PI / 2);

    const vertices = geometry.attributes['position'].array as Float32Array;

    // Modify vertices based on risk data
    for (let i = 0, x = 0; x < this.gridSize; x++) {
      for (let z = 0; z < this.gridSize; z++, i++) {
        const height = this.riskData[x][z];
        vertices[i * 3 + 1] = height; // Set Y position (elevation)
      }
    }

    geometry.computeVertexNormals(); // Update shading for better peaks

    const colors = new Float32Array(vertices.length);
    for (let i = 0; i < vertices.length / 3; i++) {
      const height = vertices[i * 3 + 1];
    
      if (height < 2) { // Low Risk (Green)
        colors[i * 3] = 0.0;  
        colors[i * 3 + 1] = 1.0;  
        colors[i * 3 + 2] = 0.0;  // #00FF00 (Green)
      } else if (height < 4) { // Moderate Risk (Yellow)
        colors[i * 3] = 1.0;  
        colors[i * 3 + 1] = 1.0;  
        colors[i * 3 + 2] = 0.0;  // #FFFF00 (Yellow)
      } else if (height < 6) { // Elevated Risk (Orange)
        colors[i * 3] = 1.0;  
        colors[i * 3 + 1] = 0.65;  
        colors[i * 3 + 2] = 0.0;  // #FFA500 (Orange)
      } else if (height < 8) { // High Risk (Orange-Red)
        colors[i * 3] = 1.0;  
        colors[i * 3 + 1] = 0.27;  
        colors[i * 3 + 2] = 0.0;  // #FF4500 (Orange-Red)
      } else if (height < 9) { // Severe Risk (Red)
        colors[i * 3] = 1.0;  
        colors[i * 3 + 1] = 0.0;  
        colors[i * 3 + 2] = 0.0;  // #FF0000 (Red)
      } else { // Critical Risk (Dark Red)
        colors[i * 3] = 0.5;  
        colors[i * 3 + 1] = 0.0;  
        colors[i * 3 + 2] = 0.0;  // #800000 (Dark Red)
      }
    }
    
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      wireframe: false,
      side: THREE.DoubleSide
    });

    const terrain = new THREE.Mesh(geometry, material);
    scene.add(terrain);
  }

  addGrid(scene: THREE.Scene) {
    const grid = new THREE.GridHelper(
      this.gridSize * this.gridSpacing,
      this.gridSize,
      0xffffff,
      0x666666 // Grid color
    );
    grid.position.y = 0.1; // Slightly above terrain to be visible
    scene.add(grid);
  }

  addLabels(scene: THREE.Scene) {
    const labelPositions = [
      { x: -30, z: 35, text: 'AssetReachability - Adjacent' },
      { x: -20, z: 10, text: 'AssetReachability - Internet' },
      { x: 10, z: -15, text: 'AssetReachability - Intranet' },
      { x: 25, z: -35, text: 'AssetReachability - Physical' },
    ];

    labelPositions.forEach(pos => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.width = 600;
      canvas.height = 100; 

      // Background Styling with Rounded Corners
      const radius = 20; 
      context.fillStyle = '#222'; 
      this.roundRect(context, 10, 10, canvas.width - 20, canvas.height - 20, radius);
      context.fill();
  
      // Border
      context.strokeStyle = '#fff';
      context.lineWidth = 6;
      this.roundRect(context, 10, 10, canvas.width - 20, canvas.height - 20, radius);
      context.stroke();
  
      // Text Styling
      context.fillStyle = '#f0f0f0';
      context.font = 'bold 36px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(pos.text, canvas.width / 2, canvas.height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(material);

      sprite.scale.set(20, 10, 1);
      sprite.position.set(pos.x, 20, pos.z);

      scene.add(sprite);
    });
  }

  roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

}















