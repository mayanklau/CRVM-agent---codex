import { Subscription } from 'rxjs';
import { CommonService } from '../../../services/common.service';
import { Component, ElementRef, ViewChild, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-active-iot-discovery',
  templateUrl: './active-iot-discovery.component.html',
  styleUrl: './active-iot-discovery.component.scss',
})
export class ActiveIotDiscoveryComponent implements OnDestroy {
  @ViewChild('ipFileInput') ipFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('serviceScanFileInput')
  serviceScanFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('enumFileInput') enumFileInput!: ElementRef<HTMLInputElement>;
  // ── NEW ──────────────────────────────────────────────
  @ViewChild('enumDnsFileInput') enumDnsFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('enumTerminal') enumTerminal!: ElementRef;
  @ViewChild('serviceTerminalBody') serviceTerminalBody!: ElementRef;

  locationValue = ''; 
  networkScopeSwitch        = true;
  serviceScannerSwitch      = true;
  netDeviceEnumeratorSwitch = true;
  osDetection               = false;
  versionDetection          = false;
  mode: 'scope' | 'specific' = 'scope';
  scopeSpeed      = 3;
  svcSpeed        = 1000;
  snmpSpeed       = 3;
  parallelThreads = 16;
  ipRangeStart    = '';
  ipRangeEnd      = '';
  exclusions      = '';
  selectedNetworkScopeFile: File | null = null;
  targetIp        = '';
  targetPorts     = '';
  selectedIntensity:   string | null = null;
  selectedScanMethod:  string | null = null;
  selectedServiceScanFile: File | null = null;

  serviceOutputLines: { ts: string; badge: string; msg: string }[] = [];
  isServiceScanRunning = false;

  scanMethodOptions = [
    { label: 'SYN Stealth',          value: 'syn'     },
    { label: 'TCP Connect',          value: 'connect' },
    { label: 'ARP Ping Only (safe)', value: 'arp'     },
    { label: 'UDP Scan',             value: 'udp'     },
  ];

  intensityOptions = [
    { label: 'Discovery Only',       value: 'discovery' },
    { label: 'Light (top 100)',      value: 'light'     },
    { label: 'Standard (top 1000)', value: 'standard'  },
    { label: 'Full (all 65535)',     value: 'full'      },
  ];

  targetDeviceList  = '';
  selectedEnumFile: File | null = null;

  // ── NEW: DNS IP list properties ───────────────────────
  enumDnsServerIp          = '';
  enumDnsServersFromFile:  string[] = [];
  enumDnsFileName?:        string;
  enumDnsFileSize?:        number;
  selectedEnumDnsFile:     File | null = null;

  activeTab: 'v2' | 'v3' = 'v2';
  tabs = [
    { key: 'v2', label: 'SNMPv2c' },
    { key: 'v3', label: 'SNMPv3'  },
  ];

  communityString = 'public';
  snmpPort        = 161;

  selectedAuthProtocol:    string | null = null;
  selectedPrivacyProtocol: string | null = null;

  authProtocol = [
    { label: 'MD5',     value: 'MD5'     },
    { label: 'SHA',     value: 'SHA'     },
    { label: 'SHA-256', value: 'SHA-256' },
  ];
  privacyProtocol = [
    { label: 'DES',     value: 'DES'     },
    { label: 'AES',     value: 'AES'     },
    { label: 'AES-256', value: 'AES-256' },
  ];

  enumOutputLines: { ts: string; badge: string; msg: string }[] = [];
  isEnumRunning = false;

  // ── stored payloads for stream reuse ─────────────────
  private serviceScanPayload: any = {};
  private enumScanPayload:    any = {};

  private serviceSubscription: Subscription | null = null;
  private enumSubscription:    Subscription | null = null;

  constructor(private commonService: CommonService) {}

  // ── getters ──────────────────────────────────────────
  get speedLabel(): string {
    const map: Record<number, string> = {
      1: 'PARANOID (T1)',
      2: 'SNEAKY (T2)',
      3: 'NORMAL (T3)',
      4: 'AGGRESSIVE (T4)',
      5: 'INSANE (T5)',
    };
    return map[this.scopeSpeed] ?? 'NORMAL (T3)';
  }

  get speedLabelColor(): string {
    if (this.scopeSpeed <= 2) return 'font-green';
    if (this.scopeSpeed === 3) return 'font-blue';
    if (this.scopeSpeed === 4) return 'font-yellow';
    return 'font-red';
  }

  get networkScopeHasText(): boolean {
    return !!this.ipRangeStart.trim() || !!this.exclusions.trim();
  }
  get networkScopeHasFile(): boolean {
    return !!this.selectedNetworkScopeFile;
  }

  get serviceScanHasText(): boolean {
    return !!this.targetPorts.trim();
  }
  get serviceScanHasFile(): boolean {
    return !!this.selectedServiceScanFile;
  }

  get enumHasText(): boolean {
    return !!this.targetDeviceList.trim();
  }
  get enumHasFile(): boolean {
    return !!this.selectedEnumFile;
  }

  // ── NEW: DNS getters ──────────────────────────────────
  get enumDnsHasText(): boolean {
    return !!this.enumDnsServerIp.trim();
  }
  get enumDnsHasFile(): boolean {
    return !!this.selectedEnumDnsFile;
  }
  // ── network scope ────────────────────────────────────
  onNetworkScopeTextChange() {
    if (this.networkScopeHasText && this.networkScopeHasFile)
      this.clearNetworkScopeFile();
  }

  onNetworkScopeFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    if (file) {
      this.selectedNetworkScopeFile = file;
      this.ipRangeStart = '';
      this.exclusions   = '';
    }
  }

  clearNetworkScopeFile() {
    this.selectedNetworkScopeFile = null;
    if (this.ipFileInput?.nativeElement)
      this.ipFileInput.nativeElement.value = '';
  }

  // ── service scan file ────────────────────────────────
  onServiceScanTextChange() {
    if (this.serviceScanHasText && this.serviceScanHasFile)
      this.clearServiceScanFile();
  }

  onServiceScanFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    if (file) {
      this.selectedServiceScanFile = file;
      this.targetPorts = '';
    }
  }

  clearServiceScanFile() {
    this.selectedServiceScanFile = null;
    if (this.serviceScanFileInput?.nativeElement)
      this.serviceScanFileInput.nativeElement.value = '';
  }

  // ── service scanner ──────────────────────────────────
  executeServiceScan() {
    if (this.isServiceScanRunning) return;

    this.serviceOutputLines  = [];
    this.isServiceScanRunning = true;
    this.appendServiceLine('▶', 'Initiating TCP scan…');

    this.serviceScanPayload = {
      targets:    this.targetIp ? [this.targetIp] : [],
      ports:      this.targetPorts,
      intensity:  this.selectedIntensity,
      method:     this.selectedScanMethod,
      throughput: this.svcSpeed,
    };

    this.serviceSubscription?.unsubscribe();
    this.serviceSubscription = this.commonService
      .commonApiMethod('assetDiscovery', 'POST', 'tcpScan', {}, this.serviceScanPayload)
      .subscribe({
        next: (res: any) => {
          const scanId = res?.scan_id || res?.id;
          if (scanId) {
            this.appendServiceLine('[OK]', `Scan initiated — scan_id=${scanId}`);
            this.fetchServiceResult(scanId);
          } else {
            this.appendServiceLine('[ERROR]', 'No scan_id returned.');
            this.isServiceScanRunning = false;
          }
        },
        error: (err: any) => {
          this.appendServiceLine('[ERROR]', `Failed to start scan: ${err?.error?.message || err?.message}`);
          this.isServiceScanRunning = false;
        },
      });
  }

  private fetchServiceResult(scanId: string) {
    this.serviceSubscription?.unsubscribe();
    this.serviceSubscription = this.commonService
      .commonLiveApiMethod('assetDiscovery', 'POST', 'tcpStream', {}, {
        ...this.serviceScanPayload,
        scan_id: scanId,
      })
      .subscribe({
        next: (res: any) => {
          const text: string =
            typeof res === 'string' ? res : (res?.msg ?? res?.data ?? JSON.stringify(res));
          this.parseAndAppendServiceLines(text);
        },
        error: (err: any) => {
          this.appendServiceLine('[ERROR]', `Stream error: ${err?.message}`);
          this.isServiceScanRunning = false;
        },
        complete: () => {
          this.appendServiceLine('✓', 'Scan complete.');
          this.isServiceScanRunning = false;
        },
      });
  }

  private parseAndAppendServiceLines(raw: string) {
    for (const line of raw.split('\n').filter((l) => l.trim())) {
      if      (line.startsWith('[TCP]'))                              this.appendServiceLine('[OK]',    line);
      else if (/open:/i.test(line) || /^\d{1,3}(\.\d{1,3}){3}/.test(line)) this.appendServiceLine('[OK]', line);
      else if (/timeout|error|fail/i.test(line))                     this.appendServiceLine('[ERROR]', line);
      else if (/warn|detect/i.test(line))                            this.appendServiceLine('[WARN]',  line);
      else                                                            this.appendServiceLine('',        line);
    }
  }

  private appendServiceLine(badge: string, msg: string) {
    this.serviceOutputLines.push({ ts: this.nowTs(), badge, msg });
    setTimeout(() => {
      if (this.serviceTerminalBody?.nativeElement)
        this.serviceTerminalBody.nativeElement.scrollTop =
          this.serviceTerminalBody.nativeElement.scrollHeight;
    }, 0);
  }

  clearServiceOutput() {
    this.serviceOutputLines   = [];
    this.isServiceScanRunning = false;
    this.serviceSubscription?.unsubscribe();
  }

  copyServiceOutput() {
    const text = this.serviceOutputLines.map((l) => `${l.ts} ${l.badge} ${l.msg}`).join('\n');
    navigator.clipboard.writeText(text).catch(console.error);
  }

  // ── net device enumerator ────────────────────────────
// Replace the entire runEnumeration() method
runEnumeration() {
  if (this.isEnumRunning) return;

  this.enumOutputLines = [];
  this.isEnumRunning   = true;
  this.appendEnumLine('▶', 'Initiating SNMP enumeration…');

  // Build payload matching the new API structure
  this.enumScanPayload = {
    module:              'A',
    targets:             this.targetDeviceList.trim() || this.enumDnsServersFromFile.join(','),
    ports:               '22,80,443,161,8080,8443',
    dns_server:          this.enumDnsServerIp.trim() || undefined,
    community_strings:   this.activeTab === 'v2' ? this.communityString : undefined,
    probe_device_snmp:   true,
    location:            this.locationValue?.trim() || undefined,
  };

  this.enumSubscription?.unsubscribe();
  this.enumSubscription = this.commonService
    .commonApiMethod('assetDiscovery', 'POST', 'netEnumerator', {}, this.enumScanPayload)
    .subscribe({
      next: (res: any) => {
        const scanId = res?.scan_id;
        if (scanId && res?.success) {
          this.appendEnumLine('[OK]', `Scan started — scan_id=${scanId} | targets=${res.targets}`);
          this.fetchEnumResult(scanId);
        } else {
          this.appendEnumLine('[ERROR]', 'No scan_id returned from server.');
          this.isEnumRunning = false;
        }
      },
      error: (err: any) => {
        this.appendEnumLine('[ERROR]', `Failed to start enumeration: ${err?.error?.message || err?.message}`);
        this.isEnumRunning = false;
      },
    });
}

private fetchEnumResult(scanId: string) {
  this.enumSubscription?.unsubscribe();
  this.enumSubscription = this.commonService
    .commonLiveApiMethod(
      'assetDiscovery',
      'GET',
      'netStreamEnumerator',
      {},
      {},
      { scanId }           // ← just pass the params object
    )
    .subscribe({
      next: (raw: any) => {
        const text: string = typeof raw === 'string' ? raw : JSON.stringify(raw);
        this.parseAndAppendEnumLines(text);
      },
      error: (err: any) => {
        this.appendEnumLine('[ERROR]', `Stream error: ${err?.message}`);
        this.isEnumRunning = false;
      },
      complete: () => {
        this.appendEnumLine('✓', 'Enumeration complete.');
        this.isEnumRunning = false;
      },
    });
}

// Add this new private method (replaces handleEnumEvent usage for this stream)
private parseAndAppendEnumLines(raw: string) {
  const lines = raw.split('\n').filter(l => l.trim());

  for (const line of lines) {
    // Strip the "data: " SSE prefix
    const content = line.startsWith('data:') ? line.slice(5).trim() : line.trim();
    if (!content) continue;

    let badge = '';

    if      (/\[SUCCESS\]/i.test(content))  badge = '[OK]';
    else if (/\[INFO\]/i.test(content))     badge = '▶';
    else if (/\[WARNING\]/i.test(content))  badge = '[WARN]';
    else if (/\[ERROR\]/i.test(content))    badge = '[ERROR]';

    // Extract timestamp if present (format: HH:MM:SS)
    const tsMatch = content.match(/\d{2}:\d{2}:\d{2}/);
    const ts      = tsMatch ? tsMatch[0] : this.nowTs();

    // Clean message — remove the log-level tag for display
    const msg = content.replace(/\[\s*(INFO|SUCCESS|WARNING|ERROR)\s*\]/i, '').trim();

    this.enumOutputLines.push({ ts, badge, msg });
  }

  this.scrollEnumTerminal();
}

  private handleEnumEvent(event: any) {
    if (event.type === 'done') {
      this.appendEnumLine('✓', 'Enumeration complete.');
      this.isEnumRunning = false;
      return;
    }

    if (['result', 'scan_id', 'folder'].includes(event.type)) return;

    if (event.type === 'log') {
      const level = (event.level ?? '').toUpperCase();
      const badge =
        level === 'SUCCESS'                       ? '[OK]'
        : level === 'WARN' || level === 'WARNING' ? '[WARN]'
        : level === 'ERROR'                       ? '[ERROR]'
        : '';
      this.enumOutputLines.push({
        ts:    event.ts ?? this.nowTs(),
        badge,
        msg:   event.msg ?? '',
      });
      this.scrollEnumTerminal();
    }
  }

  private appendEnumLine(badge: string, msg: string) {
    this.enumOutputLines.push({ ts: this.nowTs(), badge, msg });
    this.scrollEnumTerminal();
  }

  private scrollEnumTerminal() {
    setTimeout(() => {
      if (this.enumTerminal?.nativeElement)
        this.enumTerminal.nativeElement.scrollTop =
          this.enumTerminal.nativeElement.scrollHeight;
    }, 0);
  }

  clearEnumOutput() {
    this.enumOutputLines = [];
    this.isEnumRunning   = false;
    this.enumSubscription?.unsubscribe();
  }

  copyEnumOutput() {
    const text = this.enumOutputLines.map((l) => `${l.ts} ${l.badge} ${l.msg}`).join('\n');
    navigator.clipboard.writeText(text).catch(console.error);
  }

  // ── enum IP list file ────────────────────────────────
  onEnumTextChange() {
    if (this.enumHasText && this.enumHasFile) this.clearEnumFile();
  }

  onEnumFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    if (file) {
      this.selectedEnumFile = file;
      this.targetDeviceList = '';
    }
  }

  clearEnumFile() {
    this.selectedEnumFile = null;
    if (this.enumFileInput?.nativeElement)
      this.enumFileInput.nativeElement.value = '';
  }

  // ── NEW: enum DNS file handlers ───────────────────────
  onEnumDnsTextChange() {
   if (this.enumDnsHasText && this.enumDnsHasFile) this.clearEnumDnsFile();
  }


  onEnumDnsFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (!file || !/\.(txt|csv)$/i.test(file.name)) return;

    this.enumDnsFileName     = file.name;
    this.enumDnsFileSize     = file.size;
    this.selectedEnumDnsFile = file;

    const reader  = new FileReader();
    reader.onload = () => {
      const lines = (reader.result as string)
        .split(/\r?\n/)
        .map(l => { const i = l.indexOf('#'); return (i >= 0 ? l.slice(0, i) : l).trim(); })
        .filter(l => !!l);
      this.enumDnsServersFromFile = lines;
      this.enumDnsServerIp        = lines[0] ?? '';
      input.value                 = '';
    };
    reader.readAsText(file);
  }

  clearEnumDnsFile() {
    this.selectedEnumDnsFile    = null;
    this.enumDnsFileName        = undefined;
    this.enumDnsFileSize        = undefined;
    this.enumDnsServersFromFile = [];
    if (this.enumDnsFileInput?.nativeElement)
      this.enumDnsFileInput.nativeElement.value = '';
  }

  // ── discovery scan (network scope) ───────────────────
  executeDiscoveryScan() {
    console.log('Execute discovery scan', {
      mode:         this.mode,
      ipRangeStart: this.ipRangeStart,
      exclusions:   this.exclusions,
      importedFile: this.selectedNetworkScopeFile?.name,
      speed:        this.scopeSpeed,
    });
  }

  // ── misc ─────────────────────────────────────────────
  onIpRangesTextChange(val: string) { this.ipRangeStart = val; }
  onIpFileChange(event: Event)      { this.onNetworkScopeFileSelected(event); }
  onFileSelected(event: Event)      { this.onNetworkScopeFileSelected(event); }
  clearIpFile()                     { this.clearNetworkScopeFile(); }
  importConfig()                    { console.log('Config import triggered'); }
  clearDiscoveryOutput()            {}

  // ── timestamp ─────────────────────────────────────────
  private nowTs(): string {
    return [new Date().getHours(), new Date().getMinutes(), new Date().getSeconds()]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  }

  // ── cleanup ───────────────────────────────────────────
  ngOnDestroy() {
    this.serviceSubscription?.unsubscribe();
    this.enumSubscription?.unsubscribe();
  }
}