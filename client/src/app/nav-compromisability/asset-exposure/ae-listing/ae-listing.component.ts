import {
  Component,
  Input,
  OnInit,
  ViewChild,
  Inject,
  OnChanges,
  SimpleChanges,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import { asmModel } from '../../../rbvm/shared/models/vulnerability-list';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem } from 'primeng/api';
import { saveAs } from 'file-saver';
import { TieredMenu } from 'primeng/tieredmenu';
import * as ExcelJS from 'exceljs';
import { MessageService } from 'primeng/api';
import { environment } from '../../../../environments/environment.development';
import * as d3 from 'd3';
import cloud from 'd3-cloud';
import { HierarchyRectangularNode } from 'd3-hierarchy';
import * as d3Chromatic from 'd3-scale-chromatic';

interface WordCloudItem {
  text: string;
  size: number;
}
interface CategoryNode {
  name: string;
  value: number;
  children?: CategoryNode[];
}
interface NerPost {
  content: string;
  entities: NerEntity[];
  timestamp: string;
  link: string;
}

interface NerEntity {
  text: string;
  type: string;
}

interface TreemapNode extends HierarchyRectangularNode<CategoryNode> {}
interface DKIMRecord {
  version: string;
  keyType: string;
  publicKey: string;
  notes: string;
}
@Component({
  selector: 'app-ae-listing',
  templateUrl: './ae-listing.component.html',
  styleUrl: './ae-listing.component.scss',
})
export class AeListingComponent implements OnChanges {
  model: any;
  @ViewChild('wordCloudContainer', { static: false })
  private wordCloudContainer!: ElementRef;
  @ViewChild('categoryTreemap', { static: false })
  private categoryTreemap!: ElementRef;
  @ViewChild('downloadMenu') downloadMenu!: TieredMenu;
  @Input() totalRecords: any = 0;
  @Input() severity: string = '';
  @Input() tableData: any;
  @Input() typeAe!: string;
  addressNetwork: any = 0;
  type: string = '';
  modelHeaders: any;
  popupData: any;
  showSidebar: any;
  pathParam: any;
  downloadItems: MenuItem[] = [];
  selectedFormat: string = '';
  showLoader: boolean = false;
  reportsData: any = [];
  menuItems: MenuItem[] = [];
  showCheckBoxes: any;
  selectedPatches: any[] = [];
  case: any;
  pageNumber: number = 1;
  pageSize: number = 20;

  typoList: any[] = [];
  leakedCreds: any[] = [];
  owaspList: any[] = [];
  portList: any[] = [];
  emailGateway: any = {};
  emailGatewayHosts: any;
  dmarcProperties: { [key: string]: string } = {};
  dkimRecord: DKIMRecord = {
    version: '',
    keyType: '',
    publicKey: '',
    notes: '',
  };
  subDomainDetails: any;
  //sentiment
  selectedSource: string = 'All';
  selectedCategory: string = 'all';
  sentimentAnalysisData: any;
  filteredSentimentData: any;
  wordCloudColors: string[] = [];
  pieChartData: any;
  categoryOfMentions: any;
  categoryFilterOptions: { label: string; value: string }[] = [
    { label: 'All', value: 'all' },
  ];
  totalMentionsCount: number = 0;
  categoryDistributionData: { name: string; value: number }[] = [];
  sentimentLineChartLabels: string[] = [];
  sentimentLineChartData: any;
  sentimentBarOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const percentage = this.sentimentPercentages[label] || 0;
            return `${label}: ${value} (${percentage.toFixed(2)}%)`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#8a8a9b',
          font: {
            family: '"ey_interstate", sans-serif',
            size: (2 * window.innerHeight) / 100,
            weight: 500,
          },
        },
        grid: {
          color: 'transparent',
          drawBorder: false,
        },
      },
      y: {
        ticks: {
          color: '#8a8a9b',
          font: {
            family: '"ey_interstate", sans-serif',
            size: (2 * window.innerHeight) / 100,
            weight: 500,
          },
        },
        grid: {
          color: '#1a1a24',
          drawBorder: false,
        },
      },
    },
  };

  sentimentLineChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          font: {
            size: (2 * window.innerHeight) / 100,
            family: '"ey_interstate", sans-serif',
          },
          color: '#8a8a9b',
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#8a8a9b',
          font: {
            family: '"ey_interstate", sans-serif',
            size: (2 * window.innerHeight) / 100,
            weight: 500,
          },
        },
        grid: {
          color: 'transparent',
          drawBorder: false,
        },
      },
      y: {
        ticks: {
          color: '#8a8a9b',
          font: {
            family: '"ey_interstate", sans-serif',
            size: (2 * window.innerHeight) / 100,
            weight: 500,
          },
        },
        grid: {
          color: '#1a1a24',
          drawBorder: false,
        },
      },
    },
  };

  pieOptions:any;

  sentimentCategoryData = {
    labels: ['Positive', 'Neutral', 'Negative'],
    datasets: [
      {
        data: [50, 30, 20],
        backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
      },
    ],
  };
  doughnutOptions: any;
  sentimentPercentages: { [key: string]: number } = {};
  posts: NerPost[] = [];
  wordCloudData: WordCloudItem[] = [];
  sentimentFilterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Positive', value: 'positive' },
    { label: 'Neutral', value: 'neutral' },
    { label: 'Negative', value: 'negative' },
  ];
  private sentimentLoaded = false;
  selectedSentiment: string = 'all';
  domainName = environment.domainName || 'ey.com';

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {
     this.doughnutOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      responsive: true,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            font: {
              size: (2 * window.innerHeight) / 100,
              family: '"ey_interstate", sans-serif',
            },
            color: '#8a8a9b',
          },
        },
      },
    };

    this.pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce(
              (acc: number, val: number) => acc + val,
              0
            );
            const percentage =
              total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
    elements: {
      arc: {
        borderWidth: 0,
      },
    },
    cutout: '0%',
  };
  }

  ngOnInit(): void {
    this.model = asmModel['model'];
    // this.menuItems = [
    //   {
    //     label: 'Export to Excel',
    //     icon: 'pi pi-file-excel excel-icon',
    //     command: () => this.exportToExcel(),
    //   },
    // ];
    // this.popupData = this.config.data.details;
    // this.tableData = this.config.data.tableData || this.config.data.details;
    // this.case = this.config.data.type;
    // this.getDetails();
    // this.severity = this.config.data.severity;
    // this.totalRecords = this.config.data.totalRecords;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['typeAe']) {
      console.log('AeListing loaded with type:', this.typeAe);
      this.loadData(this.typeAe);
    }
  }

loadData(type: string) {
  if (type !== 'sentiment') {
    this.sentimentLoaded = false;
  }

  switch (type) {
    case 'typo':
      this.typoSquatList();
      break;

    case 'leaked':
      this.passwordList();
      break;

    case 'owasp':
      this.owaspVulnList();
      break;

    case 'port':
      this.portInfoList();
      break;

    case 'email':
      this.getEmailGateway();
      break;

    case 'domain':
      this.getSubDomain();
      break;

    case 'codebase':
      // this.getCodebaseInfo();
      break;

    case 'sentiment':
      this.loadSentimentApis();
      break;
  }
}

  getClass(value: number): string {
    if (value <= 2.5) {
      return 'low';
    } else if (value <= 5) {
      return 'moderate';
    } else if (value <= 7.5) {
      return 'high';
    } else {
      return 'very-high';
    }
  }

  // toggleDownloadMenu(event: Event) {
  //   this.downloadMenu.toggle(event);
  // }

  // getDetails() {
  //   this.totalRecords = this.config.data.totalRecords;
  //   this.type = this.config.data.type;
  //   this.severity = this.config.data.severity;
  //   this.addressNetwork = this.config.data.ipAddress;
  //   switch (this.type) {
  //     case 'pin':
  //       this.passwordList();
  //       break;
  //     case 'typo':
  //       this.typoSquatList();
  //       break;
  //     case 'owasp':
  //       this.owaspVulnList();
  //       break;
  //     case 'port':
  //       this.portInfoList();
  //       break;
  //     default:
  //       this.popupData = this.config.data.details;
  //       break;
  //   }
  // }

  passwordList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'aePasswordList', {
        domainName: this.domainName,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.leakedCreds = res.payload;
        this.totalRecords = res.netCount;
      });
  }

  typoSquatList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'typoSquatList', {
        domainName: this.domainName,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.typoList = res?.payload || [];
        this.totalRecords = res.netCount;
      });
  }

  owaspVulnList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'owaspVulnList', {
        domainName: this.domainName,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.owaspList = res.payload;
        this.totalRecords = res.netCount;
      });
  }

  portInfoList() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'portList', {
        domainName: this.domainName,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.portList = res.payload;
        this.totalRecords = res.netCount;
      });
  }

  getEmailGateway() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'testEmailGateway', {
        domainName: this.domainName,
      })
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.emailGateway = res.result;
        this.emailGatewayHosts = this.emailGateway['mx-hosts'];
        this.parseDMARC(this.emailGateway.check_dmarc);
        this.parseDKIM(this.emailGateway.dkim_record);
      });
  }

  get formattedPublicKey(): string {
    return this.dkimRecord.publicKey.replace(/(.{55})/g, '$1<br/>');
  }

  parseDMARC(dmarcString: string) {
    const pairs = dmarcString.split(';');
    pairs.forEach((pair) => {
      const [key, value] = pair.trim().split('=');
      if (key && value) {
        const mappedKey = this.mapDMARCKey(key.trim());
        this.dmarcProperties[mappedKey] = value.replace('mailto:', '').trim();
      }
    });
  }

  mapDMARCKey(key: string): string {
    const mapping: Record<string, string> = {
      v: 'version',
      p: 'policy',
      rua: 'rua',
      ruf: 'ruf',
      sp: 'subdomainPolicy',
      pct: 'percentage',
      ri: 'reportInterval',
    };
    return mapping[key] || key;
  }

  parseDKIM(dkimString: string) {
    const parts = dkimString.split(';');
    parts.forEach((part) => {
      const [key, value] = part.trim().split('=');
      if (key && value) {
        const val = value.trim();
        switch (key.trim()) {
          case 'v':
            this.dkimRecord.version = val;
            break;
          case 'k':
            this.dkimRecord.keyType = val;
            break;
          case 'p':
            this.dkimRecord.publicKey = val;
            break;
          case 'n':
            this.dkimRecord.notes = val.split(',')[0];
            break;
        }
      }
    });
  }

  getSubDomain() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'domainEnum', {
        domainName: this.domainName,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.subDomainDetails = res.payload;
        },
        (err: any) => {
          this.loaderService.hide();
          this.subDomainDetails = [];
        }
      );
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.loadData(this.typeAe);
    }
  }

  // exportToExcel() {
  //   if (!this.tableData || this.tableData.length === 0) {
  //     return;
  //   }

  //   const workbook = new ExcelJS.Workbook();
  //   const worksheet = workbook.addWorksheet('Exported Data');

  //   worksheet.columns = this.model[this.case].tableHeaders.map(
  //     (header: any, i: number) => ({
  //       header: header.tableHeader,
  //       key: `col_${i}`,
  //       width: 20,
  //     })
  //   );

  //   const exportData = this.tableData.map((row: any, index: number) => {
  //     let rowData: any = {};
  //     this.model[this.case].tableHeaders.forEach((header: any, i: number) => {
  //       const key = this.model[this.case].tableDetails[i]?.tableDetail;
  //       if (key && key in row) {
  //         rowData[`col_${i}`] = row[key];
  //       } else {
  //         rowData[`col_${i}`] = 'N/A';
  //       }
  //     });
  //     return rowData;
  //   });

  //   exportData.forEach((row: any) => {
  //     worksheet.addRow(row);
  //   });

  //   workbook.xlsx.writeBuffer().then((buffer) => {
  //     const blob = new Blob([buffer], {
  //       type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  //     });
  //     saveAs(blob, `ExportedData_${new Date().toISOString()}.xlsx`);
  //   });

  // }

  //sentiment

  loadSentimentApis(): void {
    setTimeout(() => {
      this.fetchSentimentData();
      this.fetchWordCloudData();
      this.fetchCategoryDistribution();
      this.fetchNERData();
      this.fetchTotalMentions();
      this.fetchSentimentProgress();
    }, 0);
  }

  applyCombinedFilters(): void {
    this.fetchSentimentData();
    this.fetchWordCloudData();
    this.fetchCategoryDistribution();
    this.fetchNERData();
    this.fetchTotalMentions();
    this.fetchSentimentProgress();
  }

  fetchSentimentData() {
    this.loaderService.show();

    const params: any = {};
    if (this.selectedSource !== 'All') {
      params['df_types'] = this.selectedSource;
    }
    if (this.selectedCategory !== 'all') {
      params['category_types'] = this.selectedCategory;
    }

    this.commonService
      .commonApiMethod('sentUrl', 'GET', 'getSentiment', false, params)
      .subscribe({
        next: (res) => {
          const counts = res?.sentiment_counts || {};
          const percentages = res?.sentiment_percentages || {};
          this.sentimentPercentages = percentages;

          this.sentimentAnalysisData = {
            labels: ['Positive', 'Neutral', 'Negative'],
            datasets: [
              {
                data: [
                  counts['Positive'] || 0,
                  counts['Neutral'] || 0,
                  counts['Negative'] || 0,
                ],
                backgroundColor: [
                  this.getCssVariableValue('--blue-500'),
                  this.getCssVariableValue('--chart-others'),
                  this.getCssVariableValue('--red-500'),
                ],
                barThickness: 12,
                borderRadius: 5,
              },
            ],
          };

          this.setupSentimentCharts();
          this.loaderService.hide();
        },
        error: () => {
          this.loaderService.hide();
        },
      });
  }

  setupSentimentCharts() {
    this.filterSentimentChart();
  }

  filterSentimentChart(): void {
    if (!this.sentimentAnalysisData) return;

    const selected = this.selectedSentiment;
    const originalData = this.sentimentAnalysisData.datasets[0].data;
    const labels = this.sentimentAnalysisData.labels;
    const originalColors = [
      this.getCssVariableValue('--blue-500'),
      this.getCssVariableValue('--chart-others'),
      this.getCssVariableValue('--red-500'),
    ];

    const backgroundColor = labels.map((label: string, index: number) => {
      const l = label.toLowerCase();
      if (selected === 'all' || l === selected) {
        return originalColors[index];
      } else {
        return this.hexToRgba(originalColors[index], 0.2);
      }
    });

    this.filteredSentimentData = {
      labels: [...labels],
      datasets: [
        {
          data: [...originalData],
          backgroundColor,
          borderColor: ['transparent'],
        },
      ],
    };
  }

  hexToRgba(hex: string, opacity: number): string {
    if (!hex || typeof hex !== 'string') return 'rgba(0,0,0,' + opacity + ')';
    const bigint = parseInt(hex.replace('#', ''), 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  getCssVariableValue(variableName: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variableName)
      .trim();
  }

  fetchWordCloudData() {
    this.loaderService.show();

    const params: any = {};
    if (this.selectedSource !== 'All') params['df_types'] = this.selectedSource;
    if (this.selectedSentiment !== 'all')
      params['sentiment_types'] = this.capitalize(this.selectedSentiment);
    if (this.selectedCategory !== 'all')
      params['category_types'] = this.selectedCategory;

    this.commonService
      .commonApiMethod('sentUrl', 'GET', 'getWordCount', false, params)
      .subscribe({
        next: (res) => {
          const keywordCounts = res?.keyword_counts || {};
          const sorted = Object.entries(keywordCounts)
            .sort(([, a], [, b]) => Number(b) - Number(a))
            .slice(0, 100);

          const counts = sorted.map(([, count]) => Number(count));
          const min = Math.min(...counts);
          const max = Math.max(...counts);

          const scale = (count: number) =>
            max > min ? 12 + ((count - min) * (60 - 12)) / (max - min) : 20;

          this.wordCloudData = sorted.map(([text, count]) => ({
            text,
            size: scale(Number(count)),
          }));

          this.loaderService.hide();
          this.createWordCloud();
        },
        error: () => {
          this.loaderService.hide();
        },
      });
  }

  createWordCloud() {
    this.wordCloudColors = [
      this.getCssVariableValue('--teal-700'),
      this.getCssVariableValue('--blue-700'),
      this.getCssVariableValue('--maroon-700'),
      this.getCssVariableValue('--blue-400'),
      this.getCssVariableValue('--purple-700'),
      this.getCssVariableValue('--teal-400'),
      this.getCssVariableValue('--purple-400'),
      this.getCssVariableValue('--maroon-400'),
    ];

    const element = this.wordCloudContainer.nativeElement;
    d3.select(element).selectAll('*').remove();

    const width = element.clientWidth;
    const height = element.clientHeight;

    const layout = cloud<cloud.Word>()
      .size([width, height])
      .words(this.wordCloudData as cloud.Word[])
      .padding(5)
      .rotate(() => ~~(Math.random() * 2) * 90)
      .fontSize((d) => d.size || 10)
      .on('end', (words: cloud.Word[]) => {
        d3.select(element)
          .append('svg')
          .attr('width', width)
          .attr('height', height)
          .append('g')
          .attr('transform', `translate(${width / 2}, ${height / 2})`)
          .selectAll('text')
          .data(words)
          .enter()
          .append('text')
          .style('font-size', (d) => `${d.size}px`)
          .style(
            'fill',
            (_, i) => this.wordCloudColors[i % this.wordCloudColors.length]
          )
          .style('font-family', '"ey_interstate", sans-serif')
          .attr('text-anchor', 'middle')
          .attr(
            'transform',
            (d) => `translate(${[d.x || 0, d.y || 0]}) rotate(${d.rotate || 0})`
          )
          .text((d) => d.text || '');
      });

    layout.start();
  }

  fetchCategoryDistribution() {
    this.loaderService.show();

    const params: any = {};
    if (this.selectedSource !== 'All') params['df_types'] = this.selectedSource;
    if (this.selectedSentiment !== 'all')
      params['sentiment_types'] = this.capitalize(this.selectedSentiment);
    if (this.selectedCategory !== 'all')
      params['category_types'] = this.selectedCategory;

    this.commonService
      .commonApiMethod(
        'sentUrl',
        'GET',
        'getCategoryDistribution',
        false,
        params
      )
      .subscribe({
        next: (res) => {
          const categoryCounts = res?.category_counts || {};
          const labels = Object.keys(categoryCounts);
          const values = Object.values(categoryCounts);

          this.pieChartData = {
            labels,
            datasets: [
              {
                data: values,
                backgroundColor: [
                  this.getCssVariableValue('--purple-100'),
                  this.getCssVariableValue('--purple-200'),
                  this.getCssVariableValue('--purple-300'),
                  this.getCssVariableValue('--purple-400'),
                  this.getCssVariableValue('--purple-500'),
                  this.getCssVariableValue('--purple-600'),
                  this.getCssVariableValue('--purple-700'),
                  this.getCssVariableValue('--teal-400'),
                  this.getCssVariableValue('--teal-500'),
                  this.getCssVariableValue('--teal-600'),
                  this.getCssVariableValue('--teal-700'),
                  this.getCssVariableValue('--teal-800'),
                  this.getCssVariableValue('--teal-900'),
                  this.getCssVariableValue('--blue-200'),
                  this.getCssVariableValue('--blue-300'),
                  this.getCssVariableValue('--blue-400'),
                  this.getCssVariableValue('--blue-500'),
                  this.getCssVariableValue('--blue-600'),
                  this.getCssVariableValue('--blue-700'),
                  this.getCssVariableValue('--blue-800'),
                ],

                hoverOffset: 8,
              },
            ],
          };

          this.categoryFilterOptions = [
            { label: 'All', value: 'all' },
            ...labels.map((label) => ({ label, value: label })),
          ];

          this.filterCategoryChart();
          this.loaderService.hide();
        },
        error: () => {
          this.loaderService.hide();
        },
      });
  }

  capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  filterCategoryChart(): void {
    if (!this.pieChartData) return;

    const selected = this.selectedCategory;
    const labels = this.pieChartData.labels;
    const values = this.pieChartData.datasets[0].data;
    const originalColors = this.pieChartData.datasets[0].backgroundColor;

    const filteredColors = labels.map((label: string, i: number) => {
      return selected === 'all' || label === selected
        ? originalColors[i]
        : this.hexToRgba(originalColors[i], 0.2);
    });

    this.categoryOfMentions = {
      labels: [...labels],
      datasets: [
        {
          data: [...values],
          backgroundColor: filteredColors,
          hoverOffset: 8,
          barThickness: 3,
          borderRadius: 6,
        },
      ],
    };
    this.cdr.detectChanges();
  }

  createCategoryTreemap() {
    const element = this.categoryTreemap.nativeElement;
    const width = element.offsetWidth - 100;
    const height = 300;

    d3.select(element).selectAll('*').remove();

    const svg = d3
      .select(element)
      .append('svg')
      .attr('width', width + 80)
      .attr('height', height);

    const root = d3
      .hierarchy<CategoryNode>({
        name: 'Root',
        value: 0,
        children: this.categoryDistributionData,
      })
      .sum((d) => d.value || 0);

    const treemapLayout = d3
      .treemap<CategoryNode>()
      .size([width, height])
      .paddingInner(2);

    const treemapRoot = treemapLayout(root) as TreemapNode;

    const colorScale = d3
      .scaleLinear<string>()
      .domain([
        d3.min(this.categoryDistributionData, (d) => d.value) || 0,
        d3.max(this.categoryDistributionData, (d) => d.value) || 1,
      ])
      .range(['#f4c2c2', '#ff0000']);

    const nodes = svg
      .selectAll('g')
      .data(treemapRoot.leaves())
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${d.x0},${d.y0})`);

    nodes
      .append('rect')
      .attr('width', (d) => d.x1 - d.x0)
      .attr('height', (d) => d.y1 - d.y0)
      .style('fill', (d) => colorScale(d.data.value))
      .style('stroke', '#fff')
      .style('stroke-width', '0.5px');

    nodes.each(function (d) {
      const group = d3.select(this);
      const boxWidth = d.x1 - d.x0;
      const boxHeight = d.y1 - d.y0;

      if (boxWidth > 60 && boxHeight > 30) {
        const text = group
          .append('text')
          .text(
            d.data.name.length > 25
              ? d.data.name.slice(0, 22) + '…'
              : d.data.name
          )
          .attr('x', boxWidth / 2)
          .attr('y', boxHeight / 2)
          .attr('font-size', '10px')
          .attr('fill', '#fff')
          .attr('text-anchor', 'middle')
          .attr('alignment-baseline', 'middle');

        group.append('title').text(d.data.name);
      }
    });
    this.createLegend(svg, width, height);
  }

  createLegend(
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    width: number,
    height: number
  ) {
    const legendWidth = 15;
    const legendHeight = 120;
    const legendX = width + 20;
    const legendY = (height - legendHeight) / 2;

    const defs = svg.append('defs');
    const linearGradient = defs
      .append('linearGradient')
      .attr('id', 'legendGradient')
      .attr('x1', '0%')
      .attr('y1', '100%')
      .attr('x2', '0%')
      .attr('y2', '0%');

    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      linearGradient
        .append('stop')
        .attr('offset', `${t * 100}%`)
        .attr('stop-color', d3Chromatic.interpolateInferno(t));
    }

    svg
      .append('rect')
      .attr('x', legendX)
      .attr('y', legendY)
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .style('fill', 'url(#legendGradient)');

    svg
      .append('text')
      .attr('x', legendX + legendWidth + 5)
      .attr('y', legendY + 10)
      .attr('font-size', '10px')
      .attr('fill', '#fff')
      .text('High');

    svg
      .append('text')
      .attr('x', legendX + legendWidth + 5)
      .attr('y', legendY + legendHeight)
      .attr('font-size', '10px')
      .attr('fill', '#fff')
      .text('Low');
  }

  getHighlightedContent(post: NerPost): string {
    let highlighted = post.content;

    post.entities.forEach((entity) => {
      const safeText = entity.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${safeText}\\b`, 'gi');
      const className = entity.type.toLowerCase();
      highlighted = highlighted.replace(
        regex,
        `<span class="highlight ${className}">
         ${
           entity.text
         } <span class="label ${className}">${entity.type.toUpperCase()}</span>
       </span>`
      );
    });

    return highlighted;
  }

  fetchNERData() {
    this.loaderService.show();

    const params: any = {};
    if (this.selectedSource !== 'All') params['df_types'] = this.selectedSource;
    if (this.selectedSentiment !== 'all')
      params['sentiment_types'] = this.capitalize(this.selectedSentiment);
    if (this.selectedCategory !== 'all')
      params['category_types'] = this.selectedCategory;

    this.commonService
      .commonApiMethod('sentUrl', 'GET', 'getNerData', false, params)
      .subscribe({
        next: (res) => {
          const results = res?.results || [];

          this.posts = results.map((entry: any) => {
            let formattedDate: Date | null = null;

            if (entry.timestamp && typeof entry.timestamp === 'string') {
              let ts = entry.timestamp.trim();

              ts = ts.replace(' ', 'T');
              if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(ts)) {
                ts += ':00';
              }

              if (!ts.includes('+') && !ts.endsWith('Z')) {
                ts += '+00:00';
              }

              const parsed = new Date(ts);
              if (!isNaN(parsed.getTime())) {
                formattedDate = parsed;
              }
            }

            return {
              content: entry.sentence,
              entities: (entry.categorized_words || []).map((cw: any) => ({
                text: cw.word,
                type: cw.label.toLowerCase(),
              })),
              timestamp: formattedDate ?? new Date(),
              link: entry.link,
            };
          });

          this.loaderService.hide();
        },
        error: () => {
          this.loaderService.hide();
        },
      });
  }

  fetchTotalMentions(): void {
    const params: any = {};
    if (this.selectedSource !== 'All') {
      params['df_types'] = this.selectedSource;
    }
    if (this.selectedSentiment !== 'all') {
      params['sentiment_types'] = this.capitalize(this.selectedSentiment);
    }
    if (this.selectedCategory !== 'all') {
      params['category_types'] = this.selectedCategory;
    }

    this.commonService
      .commonApiMethod('sentUrl', 'GET', 'totalMentions', false, params)
      .subscribe({
        next: (res) => {
          this.totalMentionsCount = res;
        },
        error: () => {
          this.totalMentionsCount = 0;
        },
      });
  }

  fetchSentimentProgress(): void {
    const params: any = {};
    if (this.selectedSource !== 'All') params['df_types'] = this.selectedSource;
    if (this.selectedSentiment !== 'all')
      params['sentiment_types'] = this.capitalize(this.selectedSentiment);
    if (this.selectedCategory !== 'all')
      params['category_types'] = this.selectedCategory;

    this.commonService
      .commonApiMethod('sentUrl', 'GET', 'sentimentProgress', params)
      .subscribe({
        next: (res) => {
          this.sentimentLineChartLabels = res.map(
            (item: any) => item.Timestamp
          );
          this.sentimentLineChartData = {
            labels: this.sentimentLineChartLabels,
            datasets: [
              {
                label: 'Positive',
                data: res.map((item: any) => item.Positive),
                borderColor: this.getCssVariableValue('--blue-500'),
                fill: false,
              },
              {
                label: 'Neutral',
                data: res.map((item: any) => item.Neutral),
                borderColor: this.getCssVariableValue('--chart-others'),
                fill: false,
              },
              {
                label: 'Negative',
                data: res.map((item: any) => item.Negative),
                borderColor: this.getCssVariableValue('--red-500'),
                fill: false,
              },
            ],
          };
        },
        error: () => {
          this.sentimentLineChartLabels = [];
          this.sentimentLineChartData = {};
        },
      });
  }
}
