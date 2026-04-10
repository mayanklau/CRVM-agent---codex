import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

export interface SystemInventory {
  Id: any;
  Hostname: string;
  IpAddress: string;
  MacAddress: string;
  Manufacturer: string;
  Model: string;
  BiosVersion: string;
  OsDistribution: string;
  OsVersion: string;
  OsFamily: string;
  SystemType: string;
  SerialNumber: string;
  SshActive: any;
  DateCollected: string;
  Architecture: string;
  Kernel: string;
  CpuModel: string;
  UptimeSeconds: any;
  BootTime: string;
  MemoryTotalMb: any;
  CpuCount: any;
  RunningProcesses: any;
  LoadAverage: string[];
  DiskUsage: string;
  NetworkInterfaces: string[];
  LoggedInUsers: string[];
  LastLoggedInUser: string;
  PrivilegedUsers: { list: string; count: string };
  NonPrivilegedUsers: { list: string; count: string };
  InstalledPackages: { count: string; recent: string[] };
  LastPatchUpdateDate?: string;
  PackagesRequiringUpdate: string[];
  RequiredPatchCount: any;
  PatchRemarks: {
    failed: string;
    successful: string;
    total_packages: string;
    timestamp: any;
    details: {
      error: Array<{
        rc: string;
        failed: string;
        changed: string;
        message: string;
        package: string;
        remediation: string;
      }>;
      installed: Array<{
        rc: string;
        failed: string;
        changed: string;
        message: string;
        package: string;
        remediation: string;
      }>;
      info: Array<{
        rc: string;
        failed: string;
        changed: string;
        message: string;
        package: string;
        remediation: string;
      }>;
    }
  };
  SecurityUpdates: string[];
  MajorInstalledPackages: string[];
  VulnerablePackages: any[];
  VulnerabilityScanSource: string;
  VulnerabilityScanTime: string;
  IsActive: any;
  CreatedDate: string;
  UpdatedDate: string;
}

@Component({
  selector: 'app-config-popup',
  templateUrl: './config-popup.component.html',
  styleUrl: './config-popup.component.scss'
})
export class ConfigPopupComponent {

  systemData: SystemInventory | null = null;
  
  diskInfo: any = {};
  storageUsagePercent: any = 0;
  activeTab = 'details';

  tabs = [
    { key: 'details', label: 'My details' },
    { key: 'hardware', label: 'Hardware & Performance' },
    { key: 'storage', label: 'Storage & Network' },
    { key: 'users', label: 'Users & Access' },
    { key: 'patching', label: 'Patching & Vulnerabilities' }
  ];

  targetIp: any;

  constructor(public config: DynamicDialogConfig) {}

  ngOnInit() {
    this.systemData = this.config.data.details;
    this.targetIp = this.config.data.ipAddress;
    
    if (this.systemData) {
      this.parseSystemData();
    }
  }

  parseSystemData() {
    if (!this.systemData) return;
    if (this.systemData.DiskUsage) {
      const usageMatch = this.systemData.DiskUsage.match(/Total:\s*([\d.]+GB)\s*Used:\s*([\d.]+GB)\s*Free:\s*([\d.]+GB)/);
      if (usageMatch) {
        this.diskInfo = {
          total: usageMatch[1],
          used: usageMatch[2],
          available: usageMatch[3]
        };
        const totalGB = parseFloat(usageMatch[1]);
        const usedGB = parseFloat(usageMatch[2]);
        this.storageUsagePercent = Math.round((usedGB / totalGB) * 100);
      }
    }
  }

  isSshActive(): boolean {
    return this.systemData?.SshActive === 1;
  }

  formatMemory(memoryMb: any | null) : string {
    if (!memoryMb) return 'N/A';
    return (memoryMb / 1024).toFixed(1) + 'GB';
  }

  formatUptime(uptimeSeconds: any | null): string {
    if (!uptimeSeconds) return 'N/A';
    const days = Math.floor(uptimeSeconds / 86400);
    const hours = Math.floor((uptimeSeconds % 86400) / 3600);
    return `${days}d ${hours}h`;
  }

  formatBootTime(bootTime?: string | null): string {
    if (!bootTime) return 'N/A';
    return new Date(bootTime).toLocaleDateString();
  }

  formatLastPatchDate(date?: string | null): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  cleanString(value: string | string[] | undefined | null): string {
    if (!value) return 'N/A';
    if (Array.isArray(value)) {
      return value.join('').trim().replace(/\r\n/g, '');
    }
    return value.trim().replace(/\r\n/g, '');
  }

}