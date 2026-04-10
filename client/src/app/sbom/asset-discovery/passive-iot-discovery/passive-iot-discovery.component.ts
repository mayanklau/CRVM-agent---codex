import { Subscription } from 'rxjs';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { Component, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';

export interface HostnameResult {
  ip:       string;
  hostname: string;
  status:   'resolved' | 'no_ptr' | string;
}

export interface LogLine {
  ts:    string;
  badge: string;
  msg:   string;
}

@Component({
  selector:    'app-passive-iot-discovery',
  templateUrl: './passive-iot-discovery.component.html',
  styleUrl:    './passive-iot-discovery.component.scss'
})
export class PassiveIotDiscoveryComponent {

  @ViewChild('resolverTerminalBody') resolverTerminalBody!: ElementRef;

  domainServiceSwitch    = true;
  hostNameResolverSwitch = true;
  tapSpanSwitch          = true;

  targetIp              = '';
  dnsServerIp           = '';
  lastSelectedFileName?: string;
  lastSelectedFileSize?: number;
  dnsServersFromFile:   string[] = [];

  isResolverLoading = false;
  resolverLog:      LogLine[] = [];
  resolverSummary:  { total: number; resolved: number; unresolved: number } | null = null;
  resolverResults:  HostnameResult[] = [];

  // ── stored payload for stream reuse ──────────────────
  private dnsScanPayload: any = {};
  private dnsSubscription: Subscription | null = null;

  authOptions = [
    { label: 'NTLM',     value: 'NTLM'     },
    { label: 'Kerberos', value: 'Kerberos' },
    { label: 'Basic',    value: 'Basic'    }
  ];

  domainCreds = [
    { user: 'alice', pass: '****', domain: 'corp.local', dcs: 'dc1,dc2',  auth: 'NTLM'     },
    { user: 'bob',   pass: '****', domain: 'corp.local', dcs: '10.0.0.1', auth: 'Kerberos' }
  ];

  constructor(
    private commonService:   CommonService,
    private loaderService:   LoaderService,
    private changeDetection: ChangeDetectorRef
  ) {}

  // ── domain creds ─────────────────────────────────────
  addDomainCreds() {
    this.domainCreds = [
      ...this.domainCreds,
      { user: '', pass: '', domain: '', dcs: '', auth: 'NTLM' }
    ];
  }

  removeRow(i: number) {
    this.domainCreds.splice(i, 1);
  }

  // ── dns file ─────────────────────────────────────────
  onDnsFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (!file || !/\.(txt|csv)$/i.test(file.name)) return;

    this.lastSelectedFileName = file.name;
    this.lastSelectedFileSize = file.size;

    const reader  = new FileReader();
    reader.onload = () => {
      const lines = (reader.result as string)
        .split(/\r?\n/)
        .map(l => { const i = l.indexOf('#'); return (i >= 0 ? l.slice(0, i) : l).trim(); })
        .filter(l => !!l);
      this.dnsServersFromFile = lines;
      this.dnsServerIp        = lines[0] ?? '';
      input.value             = '';
    };
    reader.readAsText(file);
  }

  // ── hostname resolver ─────────────────────────────────
  executeHostnameResolver() {
    if (this.isResolverLoading) return;

    if (!this.targetIp.trim() || !this.dnsServerIp.trim()) {
      this.resolverLog = [{ ts: this.nowTs(), badge: '[ERROR]', msg: 'Please enter a target IP/subnet and DNS server IP.' }];
      return;
    }

    this.isResolverLoading = true;
    this.resolverLog       = [{ ts: this.nowTs(), badge: '[INFO]', msg: 'Starting DNS scan…' }];
    this.resolverSummary   = null;
    this.resolverResults   = [];
    this.loaderService.show();
    this.dnsSubscription?.unsubscribe();

    // ── store payload for stream reuse ───────────────
    this.dnsScanPayload = {
      targets:   this.targetIp.trim(),
      dnsServer: this.dnsServerIp.trim(),
    };

    this.dnsSubscription = this.commonService
      .commonApiMethod('assetDiscovery', 'POST', 'dnsScan', {}, this.dnsScanPayload)
      .subscribe({
        next: (res: any) => {
          const scanId = res?.scan_id || res?.id;
          if (scanId) {
            this.appendLog('[INFO]', `Scan initiated — scan_id=${scanId}`);
            this.loaderService.hide();
            this.startDnsStream(scanId);
          } else {
            this.appendLog('[ERROR]', 'No scan_id returned.');
            this.isResolverLoading = false;
            this.loaderService.hide();
            this.changeDetection.markForCheck();
          }
        },
        error: (err: any) => {
          this.isResolverLoading = false;
          this.loaderService.hide();
          this.resolverLog = [
            { ts: this.nowTs(), badge: '[ERROR]', msg: 'DNS scan failed.' },
            { ts: this.nowTs(), badge: '[ERROR]', msg: err?.error?.message || err?.message || JSON.stringify(err) }
          ];
          this.changeDetection.markForCheck();
        }
      });
  }

  private startDnsStream(scanId: string) {
    this.dnsSubscription?.unsubscribe();
    this.dnsSubscription = this.commonService
      .commonLiveApiMethod(
        'assetDiscovery',
        'POST',
        'dnsStream',
        {},
        {
          ...this.dnsScanPayload, // ── spread original payload
          scan_id: scanId,        // ── append scan_id
        },
      )
      .subscribe({
        next: (res: any) => {
          const text: string =
            typeof res === 'string'
              ? res
              : (res?.msg ?? res?.data ?? JSON.stringify(res));
          this.parseAndAppendDnsLines(text);
          this.changeDetection.markForCheck();
        },
        error: (err: any) => {
          this.appendLog('[ERROR]', `Stream error: ${err?.message || JSON.stringify(err)}`);
          this.isResolverLoading = false;
          this.loaderService.hide();
          this.changeDetection.markForCheck();
        },
        complete: () => {
          this.appendLog('[INFO]', 'DNS scan complete.');
          this.isResolverLoading = false;
          this.loaderService.hide();
          this.buildSummary();
          this.changeDetection.markForCheck();
        }
      });
  }

  // ── dns line parsing ──────────────────────────────────
  private parseAndAppendDnsLines(raw: string) {
    for (const line of raw.split('\n').filter(l => l.trim())) {
      if      (line.startsWith('[DNS]'))                this.appendLog('[INFO]',  line);
      else if (/→/.test(line) && /no PTR/i.test(line)) this.appendLog('[WARN]',  line);
      else if (/→/.test(line))                          { this.appendLog('[OK]', line); this.extractResult(line); }
      else if (/error|fail/i.test(line))                this.appendLog('[ERROR]', line);
      else                                               this.appendLog('[INFO]',  line);
    }
  }

  private extractResult(line: string) {
    const match = line.match(/^([\d.]+)\s*→\s*(.+)$/);
    if (!match) return;
    const ip      = match[1].trim();
    const hostname = match[2].trim();
    const isNoPTR = /no PTR/i.test(hostname);
    this.resolverResults.push({
      ip,
      hostname: isNoPTR ? '' : hostname,
      status:   isNoPTR ? 'no_ptr' : 'resolved',
    });
  }

  private buildSummary() {
    const total    = this.resolverResults.length;
    const resolved = this.resolverResults.filter(r => r.status === 'resolved').length;
    if (total > 0)
      this.resolverSummary = { total, resolved, unresolved: total - resolved };
  }

  // ── log helpers ───────────────────────────────────────
  private appendLog(badge: string, msg: string) {
    this.resolverLog = [...this.resolverLog, { ts: this.nowTs(), badge, msg }];
    setTimeout(() => {
      if (this.resolverTerminalBody?.nativeElement)
        this.resolverTerminalBody.nativeElement.scrollTop =
          this.resolverTerminalBody.nativeElement.scrollHeight;
    }, 0);
  }

  clearResolverLog() {
    this.resolverLog       = [];
    this.resolverSummary   = null;
    this.resolverResults   = [];
    this.isResolverLoading = false;
    this.dnsSubscription?.unsubscribe();
  }

  copyResolverLog() {
    navigator.clipboard
      .writeText(this.resolverLog.map(l => `${l.ts} ${l.badge} ${l.msg}`).join('\n'))
      .catch(console.error);
  }

  // ── timestamp ─────────────────────────────────────────
  private nowTs(): string {
    return [
      new Date().getHours(),
      new Date().getMinutes(),
      new Date().getSeconds(),
    ]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  }
}