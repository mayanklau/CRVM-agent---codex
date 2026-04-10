import { Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { CommonService } from './common.service';
import { colorMappingSeverity } from '../shared/constants/colorMapping';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError, map, switchMap } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class SharedDataService {
  colorMap: Record<string, string> = {
    SUCCESS: '#2ecc71',
    PENDING: '#9E9E9E',
    PARTIAL: '#F5A623',
    FAILED: '#a40011',
    UNKNOWN: '#FFFFFF',
  };

  iconMap: Record<string, string> = {
    PREVENTION: 'pi pi-shield',
    DETECTION: 'pi pi-eye',
    HUMAN_RESPONSE: 'pi pi-user',
  };

  iconSvgMap: Record<string, string> = {
    PREVENTION: 'assets/icons/shield.svg',
    DETECTION: 'assets/icons/detection.svg',
    HUMAN_RESPONSE: 'assets/icons/human-resource.svg',
  };

  private tagMapSubject = new BehaviorSubject<{
    [id: string]: { name: string; color: string };
  }>({});
  tagMap$ = this.tagMapSubject.asObservable();
  private injectTitleSubject = new BehaviorSubject<string>('');
  injectTitle$ = this.injectTitleSubject.asObservable();
  private endpointDeletedSubject = new BehaviorSubject<boolean>(false);
  endpointDeleted$ = this.endpointDeletedSubject.asObservable();
  public attackPatternsSubject = new BehaviorSubject<any[]>([]);
  public attackPatterns$ = this.attackPatternsSubject.asObservable();
  private organizationsMapSubject = new BehaviorSubject<{
    [id: string]: string;
  }>({});
  private orgLoaded = false;
  isTagsLoaded: boolean = false;

  constructor(private commonService: CommonService) {}

  loadAttackPatterns(): void {
    if (this.attackPatternsSubject.getValue().length > 0) {
      return;
    }

    this.commonService
      .commonApiMethod(
        'openBasUrl',
        'GET',
        'attackPatterns',
        {},
        {},
        '',
        this.commonService.getOpenBasHeaders()
      )
      .pipe(
        tap((response: any) => {
          if (Array.isArray(response)) {
            this.attackPatternsSubject.next(response);
          } else {
            this.attackPatternsSubject.next([]);
          }
        }),
        catchError((error) => {
          console.error('Error loading attack patterns:', error);
          this.attackPatternsSubject.next([]);
          return of([]);
        })
      )
      .subscribe();
  }

  loadTags(): void {
    if (this.isTagsLoaded) {
      return;
    }

    const headers: HttpHeaders = this.commonService.getOpenBasHeaders();
    this.commonService
      .commonApiMethod('openBasUrl', 'GET', 'getTags', {}, {}, '', headers)
      .pipe(
        map((tags: any[]) => {
          const map: { [id: string]: { name: string; color: string } } = {};
          for (const tag of tags) {
            map[tag.tag_id] = {
              name: tag.tag_name,
              color: tag.tag_color,
            };
          }
          return map;
        }),
        tap((map) => {
          this.tagMapSubject.next(map);
          this.isTagsLoaded = true;
        }),
        catchError((error) => {
          this.tagMapSubject.next({});
          return of({});
        })
      )
      .subscribe();
  }

  addTag(tag: { id: string; name: string; color: string }): void {
    const currentTagMap = this.tagMapSubject.getValue();
    const updatedTagMap = {
      ...currentTagMap,
      [tag.id]: {
        name: tag.name,
        color: tag.color,
      },
    };
    this.tagMapSubject.next(updatedTagMap);
  }

  loadOrganizations(): Observable<{ [id: string]: string }> {
    if (this.orgLoaded) {
      return this.organizationsMapSubject.asObservable();
    }

    return this.commonService
      .commonApiMethod(
        'openBasUrl',
        'GET',
        'organizations',
        {},
        '',
        {},
        this.commonService.getOpenBasHeaders()
      )
      .pipe(
        tap((response: any[]) => {
          const orgMap = response.reduce((acc, org) => {
            acc[org.organization_id] = org.organization_name;
            return acc;
          }, {} as { [id: string]: string });

          this.organizationsMapSubject.next(orgMap);
          this.orgLoaded = true;
        }),
        switchMap(() => this.organizationsMapSubject.asObservable())
      );
  }

  getOrganizationsMap(): Observable<{ [id: string]: string }> {
    return this.organizationsMapSubject.asObservable();
  }

  getAvgResult(scores: any[], type: string): string {
    const score = scores.find((s: any) => s.type === type);
    return score ? score.avgResult : '-';
  }

  getChipClass(status: string): string {
    switch (status) {
      case 'RUNNING':
        return 'chip chip-ongoing';
      case 'FINISHED':
        return 'chip chip-finished';
      default:
        return 'chip';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'ERROR':
        return 'error-badge';
      case 'MAYBE_PREVENTED':
        return 'maybe-prevented-badge';
      case 'INJECT_EXECUTED':
        return 'inject-executed-badge';
      case 'SUCCESS':
        return 'inject-executed-badge';
      case 'FAILED':
        return 'failed-badge';
      default:
        return 'error-badge';
    }
  }

  getSeverityColor(severity: string): string {
    if (!severity) return '#424242';
    const key =
      severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase();
    return colorMappingSeverity[key] || '#424242';
  }

  getSeverityChipStyle(severity: string): {
    class: string;
    style: { [key: string]: string };
  } {
    const color = this.getSeverityColor(severity);
    return {
      class: 'severity-chip',
      style: {
        backgroundColor: color,
        color: color.toLowerCase() === '#f9c816' ? '#000' : '#fff',
      },
    };
  }

  getSeverityKnobConfig(severity: string | null | undefined): {
    value: number;
    template: string;
    color: string;
  } {
    const lowerCaseSeverity = severity?.toLowerCase();
    switch (lowerCaseSeverity) {
      case 'high':
        return { value: 75, template: 'High', color: 'var(--yellow-500)' };
      case 'medium':
        return { value: 50, template: 'Medium', color: 'var(--orange-500)' };
      case 'low':
        return { value: 25, template: 'Low', color: 'var(--green-500)' };
      default:
        return {
          value: 0,
          template: '—',
          color: 'var(--text-color-secondary)',
        };
    }
  }

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'SUCCESS':
        return 'status-success';
      case 'FAILED':
        return 'status-failed';
      case 'PENDING':
        return 'status-pending';
      case 'PARTIAL':
        return 'status-partial';
      default:
        return 'status-unknown';
    }
  }

  getChartScores(pieChartData: any) {
    return pieChartData.map((item: any) => {
      const filteredDistribution = item.distribution.filter(
        (d: any) => d.value > 0
      );
      const labels = filteredDistribution.map((d: any) => d.label);
      const values = filteredDistribution.map((d: any) => d.value);
      const backgroundColors = filteredDistribution.map(
        (d: any) => this.colorMap[d.id]
      );

      return {
        type: item.type,
        label: this.capitalizeWords(item.type.replace('_', ' ')),
        iconClass: this.iconMap[item.type],
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: backgroundColors,
              borderColor: 'black',
              borderWidth: 2,
            },
          ],
        },
      };
    });
  }

  getInjectStatus(injectObject: any) {
    if (!injectObject.inject_ready) return 'MISSING CONTENT';
    return injectObject.inject_enabled ? 'ENABLED' : 'DISABLED';
  }

  getInjectTypeLabel(inject: any): string {
    const label =
      inject?.inject_injector_contract?.injector_contract_labels?.en;
    if (label) return label;

    return inject?.inject_title;
  }

  secondsToDhms(seconds: number) {
    const days = Math.floor(seconds / 86400);
    seconds -= days * 86400;
    const hours = Math.floor(seconds / 3600);
    seconds -= hours * 3600;
    const minutes = Math.floor(seconds / 60);
    return { days, hours, minutes };
  }

  dhmsToSeconds(days: number, hours: number, minutes: number) {
    return (days || 0) * 86400 + (hours || 0) * 3600 + (minutes || 0) * 60;
  }

  private capitalizeWords(input: string): string {
    return input.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase());
  }

  setInjectTitle(title: string) {
    this.injectTitleSubject.next(title);
  }

  notifyEndpointDeleted() {
    this.endpointDeletedSubject.next(true);
  }

  resetEndpointDeleted() {
    this.endpointDeletedSubject.next(false);
  }

  getAttackPatterns(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.commonService
        .commonApiMethod(
          'openBasUrl',
          'GET',
          'attackPatterns',
          {},
          {},
          '',
          this.commonService.getOpenBasHeaders()
        )
        .subscribe({
          next: (response: any) => {
            if (response && Array.isArray(response)) {
              resolve(response);
            } else {
              resolve([]);
            }
          },
          error: (error) => {
            console.error('Error loading attack patterns:', error);
            reject(error);
          },
        });
    });
  }

  getKillChainPhases(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.commonService
        .commonApiMethod(
          'openBasUrl',
          'GET',
          'killChainPhases',
          {},
          {},
          '',
          this.commonService.getOpenBasHeaders()
        )
        .subscribe({
          next: (response: any) => {
            if (response && Array.isArray(response)) {
              resolve(response);
            } else {
              resolve([]);
            }
          },
          error: (error) => {
            console.error('Error loading kill chain phases:', error);
            reject(error);
          },
        });
    });
  }
  getPlayers(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.commonService
        .commonApiMethod(
          'openBasUrl',
          'GET',
          'players',
          {},
          {},
          '',
          this.commonService.getOpenBasHeaders()
        )
        .subscribe({
          next: (response: any) => {
            if (response && Array.isArray(response)) {
              resolve(response);
            } else {
              resolve([]);
            }
          },
          error: (error) => {
            console.error('Error loading players', error);
            reject(error);
          },
        });
    });
  }
  getTeams(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.commonService
        .commonApiMethod(
          'openBasUrl',
          'GET',
          'createTeam',
          {},
          {},
          '',
          this.commonService.getOpenBasHeaders()
        )
        .subscribe({
          next: (response: any) => {
            if (response && Array.isArray(response)) {
              resolve(response);
            } else {
              resolve([]);
            }
          },
          error: (error) => {
            console.error('Error loading teams', error);
            reject(error);
          },
        });
    });
  }

  getSeverityRotation(severity: string): string {
    const rotations: { [key: string]: string } = {
      low: 'rotate(45deg)',
      medium: 'rotate(90deg)',
      high: 'rotate(125deg)',
      critical: 'rotate(180deg)',
    };

    const rotation = rotations[severity?.toLowerCase()] || 'rotate(45deg)';
    return rotation;
  }

  getSeverityColorGauge(severity: string): string {
    const colors: { [key: string]: string } = {
      low: 'var(--blue-500)',
      medium: 'var(--green-500)',
      high: 'var(--orange-400)',
      critical: 'var(--red-400)',
    };
    return colors[severity?.toLowerCase()] || colors['low'];
  }

  getSeverityDashArray(severity: string): string {
    const circumference = Math.PI * 60; // Half circle circumference
    const percentages: { [key: string]: number } = {
      low: 25,
      medium: 50,
      high: 75,
      critical: 100,
    };

    const percentage = percentages[severity?.toLowerCase()] || 25;
    const filled = (circumference * percentage) / 100;
    const empty = circumference - filled;

    return `${filled} ${empty}`;
  }

  getProgressClass(label: string, data: any): string {
    if (label === 'Prevention') return 'prevention-fill';
    if (label === 'Detection') return 'detection-fill';
    if (label === 'Human Response') return 'human-response-fill';
    return 'default-fill';
  }

  private severityToValue(severity: string): number {
    const severityMap: { [key: string]: number } = {
      low: 2.5,
      medium: 5,
      high: 7.5,
      critical: 10,
    };

    return severityMap[severity?.toLowerCase()] || 0;
  }

  getCssVariableValue(variableName: string): string {
    try {
      const value = getComputedStyle(document.documentElement)
        .getPropertyValue(variableName)
        .trim();

      if (value && value !== '') {
        return value;
      }
    } catch (error) {
      console.warn(`Failed to get CSS variable ${variableName}:`, error);
    }

    return '';
  }

  getColorForValue(normalizedValue: number): string {
    const severityColors: [number, string][] = [
      [0.3, this.getCssVariableValue('--blue-500')],
      [0.5, this.getCssVariableValue('--green-500')],
      [0.7, this.getCssVariableValue('--orange-400')],
      [1.0, this.getCssVariableValue('--red-400')],
    ];

    let selectedColor = severityColors[severityColors.length - 1][1];

    for (let i = 0; i < severityColors.length; i++) {
      if (normalizedValue <= severityColors[i][0]) {
        selectedColor = severityColors[i][1];
        break;
      }
    }

    if (!selectedColor || selectedColor.trim() === '') {
      const fallbackColors: [number, string][] = [
        [0.3, '#22c55e'],
        [0.5, '#eab308'],
        [0.7, '#f97316'],
        [1.0, '#dc2626'],
      ];

      for (let i = 0; i < fallbackColors.length; i++) {
        if (normalizedValue <= fallbackColors[i][0]) {
          selectedColor = fallbackColors[i][1];
          break;
        }
      }
    }

    return selectedColor;
  }

  getGaugeOption(value: number, max: number, severity: string): any {
    const normalizedValue = value / max;
    const color = this.getColorForValue(normalizedValue);

    return {
      series: [
        {
          type: 'gauge',
          radius: '90%',
          min: 0,
          max: max,
          progress: {
            show: true,
            width: 10,
            itemStyle: { color },
          },
          detail: {
            show: true,
            fontSize: 16,
            color: '#fff',
            formatter: () => severity,
          },
          data: [{ value, name: 'Severity' }],
        },
      ],
    };
  }

  getMeterData(chart: any): any[] {
    if (!chart?.data?.datasets?.[0]?.data) {
      return [{ label: 'Empty', value: 100, color: '#21262d' }];
    }

    const data = chart.data.datasets[0].data as number[];
    const labels = chart.data.labels || [];

    if (!Array.isArray(data) || data.length === 0) {
      return [{ label: 'Empty', value: 100, color: '#21262d' }];
    }

    const total = data.reduce((sum: number, val: number) => sum + val, 0);

    if (total === 0) {
      return [{ label: 'Empty', value: 100, color: '#21262d' }];
    }

    const meterItems: any[] = [];
    let successPercentage = 0;
    let failurePercentage = 0;

    data.forEach((value: number, index: number) => {
      if (value > 0) {
        const label = labels[index] || `Item ${index + 1}`;
        const percentage = Math.round((value / total) * 100);

        const labelLower = label.toLowerCase();
        if (
          labelLower.includes('successful') ||
          labelLower.includes('blocked') ||
          (labelLower.includes('detected') && !labelLower.includes('not'))
        ) {
          successPercentage += percentage;
        } else {
          failurePercentage += percentage;
        }
      }
    });

    if (successPercentage > 0) {
      meterItems.push({
        label: 'Success',
        value: successPercentage,
        color: '#197335',
      });
    }
    if (failurePercentage > 0) {
      meterItems.push({
        label: 'Failed',
        value: failurePercentage,
        color: '#a40011',
      });
    }
    if (meterItems.length === 0) {
      return [{ label: 'Empty', value: 100, color: '#21262d' }];
    }

    return meterItems;
  }

  getSuccessPercentage(chart: any): number {
    if (!chart?.data?.datasets?.[0]?.data) {
      return 0;
    }

    const data = chart.data.datasets[0].data as number[];
    const labels = chart.data.labels || [];
    const total = data.reduce((sum: number, val: number) => sum + val, 0);

    if (total === 0) return 0;

    const successIndex = labels.findIndex((label: string) => {
      const labelLower = label.toLowerCase();
      return (
        labelLower.includes('successful') ||
        labelLower.includes('blocked') ||
        (labelLower.includes('detected') && !labelLower.includes('not'))
      );
    });

    if (successIndex !== -1) {
      return Math.round((data[successIndex] / total) * 100);
    }

    return 0;
  }

  getDisplayText(chart: any): string {
    const successPercentage = this.getSuccessPercentage(chart);
    switch (chart.label) {
      case 'Prevention':
        return successPercentage > 0 ? 'Prevented' : 'Not Prevented';
      case 'Detection':
        return successPercentage > 0 ? 'Detected' : 'Not Detected';
      case 'Human Response':
        return successPercentage > 0 ? 'Successful' : 'Failed';
      default:
        return '—';
    }
  }

  getMeterTooltip(chart: any): string {
    if (!this.hasValidData(chart)) {
      return 'No data available';
    }

    const successPercentage = this.getSuccessPercentage(chart);
    const failurePercentage = 100 - successPercentage;

    if (successPercentage === 100) {
      return `${successPercentage}% ${this.getDisplayText(chart)}`;
    } else if (successPercentage === 0) {
      return `${failurePercentage}% ${this.getDisplayText(chart)}`;
    } else {
      return `Success: ${successPercentage}% | Failure: ${failurePercentage}%`;
    }
  }

  hasValidData(chart: any): boolean {
    if (!chart?.data?.datasets?.[0]?.data) return false;
    const data = chart.data.datasets[0].data as number[];
    const total = data.reduce((sum: number, val: number) => sum + val, 0);
    return total > 0;
  }

  getTotalPercentage(chart: any): number {
    if (!chart?.data?.datasets?.[0]?.data) {
      return 0;
    }
    const data = chart.data.datasets[0].data as number[];
    const total = data.reduce((sum: number, val: number) => sum + val, 0);
    return total > 0 ? 100 : 0;
  }
}
