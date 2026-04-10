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

  zoneBoundaries: { [key: string]: { xMin: number; xMax: number; zMin: number; zMax: number } } = {
    'Internet Exposed': { xMin: -200, xMax: 0, zMin: -200, zMax: 0 },
    'Internal Network': { xMin: 0, xMax: 200, zMin: -200, zMax: 0 },
    'Backoffice Exposed': { xMin: -200, xMax: 0, zMin: 0, zMax: 200 },
    'Physical Network': { xMin: 0, xMax: 200, zMin: 0, zMax: 200 },
  };

  constructor(private commonService: CommonService, private loaderService: LoaderService) {}

  ngOnInit(): void {
    this.fetchIPData();
  }

  ngAfterViewInit() {
    this.create3DSurfaceChart();
  }

  fetchIPData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'scannedHostsReachability', { zoneId: 1, scannerId: 1 })
      .subscribe(
        (res: any) => {
          if (res?.success && res.payload) {
            this.transformAPIData(res.payload);
          }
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
    payload.forEach((zone: any) => {
      const zoneName = this.getZoneFromReachability(zone.AssetReachability);
      zone.IpList.forEach((ipData: { IpAddress: string; Score: string }) => {
        const severity = this.getSeverityFromScore(parseFloat(ipData.Score));
        this.dynamicIPs.push({
          ip: ipData.IpAddress,
          zone: zoneName,
          severity: severity,
          score: parseFloat(ipData.Score),
        });
      });
    });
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

  create3DSurfaceChart() {
    const container = this.heatmapContainer.nativeElement;
    container.innerHTML = ''; // Clear previous render if any

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1C1C1C');
    const camera = new THREE.PerspectiveCamera(75, container.offsetWidth / container.offsetHeight, 0.1, 1000);

    camera.position.set(0, 300, 500);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableDamping = true;

    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(100, 200, 100).normalize();
    scene.add(directionalLight);

    // Zone color mapping
    // const zoneColors: { [key: string]: THREE.Color } = {
    //   'Internet Exposed': new THREE.Color(0x3B6DB0),
    //   'Internal Network': new THREE.Color(0x61B255),
    //   'Backoffice Exposed': new THREE.Color(0xB37736),
    //   'Physical Network': new THREE.Color(0x5D3A9B),
    // };

    const zoneColors: { [key: string]: THREE.Color } = {
      'Internet Exposed': new THREE.Color(0xADD8E6), // Light Blue
      'Internal Network': new THREE.Color(0x4682B4), // Steel Blue
      'Backoffice Exposed': new THREE.Color(0x4169E1), // Royal Blue
      'Physical Network': new THREE.Color(0x00008B), // Dark Blue
    };
    
    // Define boundaries for each zone based on X and Z coordinates
    const zoneBoundaries: { [key: string]: { xMin: number; xMax: number; zMin: number; zMax: number } } = {
      'Internet Exposed': { xMin: -200, xMax: 0, zMin: -200, zMax: 0 },
      'Internal Network': { xMin: 0, xMax: 200, zMin: -200, zMax: 0 },
      'Backoffice Exposed': { xMin: -200, xMax: 0, zMin: 0, zMax: 200 },
      'Physical Network': { xMin: 0, xMax: 200, zMin: 0, zMax: 200 },
    };

    // Create the base grid layer with zone-based colors
    const planeGeometry = new THREE.PlaneGeometry(400, 400, 49, 49);
    planeGeometry.rotateX(-Math.PI / 2);

    const position = planeGeometry.attributes['position'];
    const colors = [];

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const height = this.getHeightFromData(x, z);
      position.setY(i, height);

      let color = new THREE.Color(0x333333); // Default color

      // Determine which zone this vertex belongs to
      for (const zoneName in zoneBoundaries) {
        const boundary = zoneBoundaries[zoneName as keyof typeof zoneBoundaries];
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
    scene.add(plane);

    // Add IP markers
   // Add IP markers
this.dynamicIPs.forEach((ipData) => {
  this.placeIconForIP(scene, ipData);
});

// Add zone labels
this.createZoneLabels(scene);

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
    const xOffset = (Math.random() - 0.5) * 400;
    const zOffset = (Math.random() - 0.5) * 400;

    const peakHeight = this.getHeightFromData(xOffset, zOffset);
    const color = this.getSeverityColor(ipData.severity);

    const iconMesh = this.createIconMesh('\uf108', color); // Unicode for computer icon
    iconMesh.position.set(xOffset, peakHeight + 5, zOffset);
    scene.add(iconMesh);

    const ipLabel = this.createTextLabel(ipData.ip, color, 50);
    ipLabel.position.set(xOffset, peakHeight + 15, zOffset);
    scene.add(ipLabel);
  }

  createIconMesh(icon: string, color: string): THREE.Mesh {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    context.font = '50px FontAwesome';
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(icon, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const iconMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
    const iconMesh = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), iconMaterial);

    return iconMesh;
  }

  createTextLabel(text: string, color: string, fontSize: number) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    const padding = fontSize / 3;
    canvas.width = (fontSize * text.length) / 1.5 + padding;
    canvas.height = fontSize + padding;

    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.font = `${fontSize}px Arial`;
      context.fillStyle = color;
      context.textBaseline = 'middle';
      context.textAlign = 'center';
      context.fillText(text, canvas.width / 2, canvas.height / 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);

    const scaleFactor = 0.15;
    sprite.scale.set(canvas.width * scaleFactor, canvas.height * scaleFactor, 1);
    return sprite;
  }

  createZoneLabels(scene: THREE.Scene) {
    const zoneNames = Object.keys(this.zoneBoundaries); // Update to use this.zoneBoundaries

    zoneNames.forEach(zoneName => {
      const boundary = this.zoneBoundaries[zoneName]; // Update to use this.zoneBoundaries
      
      // Calculate the center position of the zone for the label
      const centerX = (boundary.xMin + boundary.xMax) / 2;
      const centerZ = (boundary.zMin + boundary.zMax) / 2;
  
      // Create the label and set its position slightly higher than the IP labels
      const label = this.createTextLabel(zoneName, '#FFFFFF', 50); // Change color as needed
      label.position.set(centerX, this.getHeightFromData(centerX, centerZ) + 20, centerZ); // Adjust height as needed
      scene.add(label);
    });
  }
  
}