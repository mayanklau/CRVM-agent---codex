import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-zone-separation',
  templateUrl: './zone-separation.component.html',
  styleUrls: ['./zone-separation.component.scss'],
})
export class ZoneSeparationComponent implements OnInit, AfterViewInit {
  activeTab: number = 0;

  @ViewChild('heatmapContainer', { static: false }) heatmapContainer!: ElementRef;
  @ViewChild('legendContainer', { static: false }) legendContainer!: ElementRef;

  attackLandscapeContent: string = "Content for Attack Landscape goes here...";
  threatIntelligenceContent: string = "Insights and data related to threats will be displayed here.";
  compromisabilityData = [
    {
      asset: '192.168.1.1',
      adversarialTactics: 'Poisoning Attacks',
      attackTTP: 'T1557.001, T1557.002',
      defendTTP: 'Not Available',
      noOfHops: 5,
      vulnerabilities: 'LLMNR/NBT-NS network Poisoning',
      severity: 'Critical',
    },
    {
      asset: '192.168.4.5',
      adversarialTactics: 'Evasion Attacks',
      attackTTP: 'T1497.003, T1070.001',
      defendTTP: 'Not Available',
      noOfHops: 4,
      vulnerabilities: 'Initial Access, Privilege Escalation',
      severity: 'Critical',
    },
  ];

  dynamicIPs: any = [];

  constructor(private commonService: CommonService, private loaderService: LoaderService) {}

  ngOnInit(): void {
    this.fetchIPData();
  }

  ngAfterViewInit() {
    if (this.activeTab === 2) {
      this.create3DSurfaceChart();
      this.createLegend();
    }
  }

  onTabChange(event: any): void {
    this.activeTab = event.index;
    if (this.activeTab === 2) {
      this.create3DSurfaceChart();
      this.createLegend();
    }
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
    if (score >= 7.5) return 'critical';
    else if (score >= 5) return 'high';
    else if (score >= 2.5) return 'medium';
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

    // Create the grid layout for the 3D surface
    const gridSize = 200;
    const zoneData = [
      { name: 'Internet Exposed', color: '#7EC8E3', startX: -gridSize, startZ: -gridSize },
      { name: 'Internal Network', color: '#5F9EA0', startX: 0, startZ: -gridSize },
      { name: 'Backoffice Exposed', color: '#4682B4', startX: -gridSize, startZ: 0 },
      { name: 'Physical Network', color: '#2F4F4F', startX: 0, startZ: 0 },
    ];

    zoneData.forEach(zone => {
      this.createZoneGrid(scene, zone);
    });

    this.dynamicIPs.forEach((ipData: any) => {
      const zone = zoneData.find(z => z.name === ipData.zone);
      if (zone) {
        this.placeIPOnGrid(scene, ipData, zone);
      }
    });

    this.updateVertexHeights(renderer, scene, camera, controls);
  }

  createZoneGrid(scene: THREE.Scene, zone: { name: string; color: string; startX: number; startZ: number }) {
    const gridHelper = new THREE.GridHelper(200, 10, 0x808080, 0x404040);
    gridHelper.position.set(zone.startX + 100, 0, zone.startZ + 100); // Center the grid
    scene.add(gridHelper);

    const planeGeometry = new THREE.PlaneGeometry(200, 200, 20, 20);
    const planeMaterial = new THREE.MeshStandardMaterial({
      color: zone.color,
      side: THREE.DoubleSide,
      wireframe: true,
    });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.position.set(zone.startX + 100, 0, zone.startZ + 100);
    plane.rotation.x = -Math.PI / 2;
    scene.add(plane);

    const positionAttribute = plane.geometry.attributes['position'];
    this.dynamicIPs.forEach((ipData: any) => {
      const index = this.getNearestVertexIndex(positionAttribute.array as Float32Array, zone, ipData.score);
      const height = ipData.score * 10; 
      positionAttribute.setY(index / 3, height);
    });
    positionAttribute.needsUpdate = true;
  }

  placeIPOnGrid(scene: THREE.Scene, ipData: any, zone: { name: string; startX: number; startZ: number }) {
    const xOffset = Math.random() * 150 - 75; 
    const zOffset = Math.random() * 150 - 75;

    const ipMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5, 32, 32),
      new THREE.MeshStandardMaterial({
        color: this.getSeverityColor(ipData.severity),
        emissive: this.getSeverityColor(ipData.severity),
        emissiveIntensity: 0.3,
      })
    );
    ipMesh.position.set(zone.startX + 100 + xOffset, ipData.score * 5, zone.startZ + zOffset);
    scene.add(ipMesh);

    const ipLabel = this.createTextLabel(ipData.ip, '#FFFFFF', 50);
    ipLabel.position.set(ipMesh.position.x, ipMesh.position.y + 10, ipMesh.position.z);
    scene.add(ipLabel);
  }

  updateVertexHeights(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, controls: OrbitControls) {
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
  }

  createLegend() {
    const container = this.legendContainer.nativeElement;
    container.innerHTML = '';

    const legendData = [
      { zone: 'Internet Exposed', color: '#7EC8E3' },
      { zone: 'Internal Network', color: '#5F9EA0' },
      { zone: 'Backoffice Exposed', color: '#4682B4' },
      { zone: 'Physical Network', color: '#2F4F4F' },
    ];

    legendData.forEach(legend => {
      const legendItem = document.createElement('div');
      legendItem.style.display = 'flex';
      legendItem.style.alignItems = 'center';
      legendItem.style.marginBottom = '10px';

      const colorSquare = document.createElement('div');
      colorSquare.style.width = '20px';
      colorSquare.style.height = '20px';
      colorSquare.style.backgroundColor = legend.color;
      colorSquare.style.marginRight = '10px';

      const label = document.createElement('span');
      label.textContent = legend.zone;

      legendItem.appendChild(colorSquare);
      legendItem.appendChild(label);
      container.appendChild(legendItem);
    });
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

  getNearestVertexIndex(array: Float32Array, zone: { name: string; startX: number; startZ: number }, score: number): number {
    return 0;
  }
}
