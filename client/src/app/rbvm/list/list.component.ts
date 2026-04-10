import {
  ChangeDetectorRef,
  Component,
  OnInit,
  Input,
  EventEmitter,
  OnChanges,
  Output,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonService } from '../../services/common.service';
import { ActivatedRoute, Router } from '@angular/router';
import { vulnerability } from '../shared/models/vulnerability-list';
import { LoaderService } from '../../services/loader.service';
import { PopupComponentComponent } from '../popup-component/popup-component.component';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, SelectItem } from 'primeng/api';
import jsPDF from 'jspdf';
import { CheckboxChangeEvent } from 'primeng/checkbox';
import { RiskPopupComponent } from '../risk-acceptance/risk-popup/risk-popup.component';
import { Subscription } from 'rxjs';
import html2canvas from 'html2canvas';
import { MessageService } from 'primeng/api';
import {
  fieldsHost,
  fieldsVuln,
  fieldsCWE,
  fieldsUniqueVuln,
  fieldsTop5,
  fieldsSankeyVuln,
  fieldsAutoHost,
  FIELDS_MAP,
} from '../shared/models/sort-fields';
import { ConfigPopupComponent } from '../../nav-discovery/config-popup/config-popup.component';
import { SearchEvent } from '../../shared/components/list-search/list-search.component';
@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent implements OnChanges, OnInit {
  errorLoadingListData: boolean = false;
  model: any;
  modelHeaders: any;
  listData: any[] = [];
  totalRecords: number = 0;
  isdownloading: boolean = false;

  @Input() type: string = '';
  @Input() listTitle: string = '';
  @Input() pathParam: string = '';
  @Input() showClose: boolean = true;
  selectedSeverity: string = this.pathParam;
  @Output() changeDetail = new EventEmitter<boolean>();
  @Output() closeList: EventEmitter<void> = new EventEmitter<void>();
  legends = [
    { name: 'High', color: '#45B29D' },
    { name: 'Medium', color: '#EFC94C' },
    { name: 'Low', color: '#DF5A49' },
  ];

  chartData = [
    {
      label: 'Bar Three',
      categories: [
        { name: 'High', value: '1', width: '1%', color: '#832321' },
        { name: 'Medium', value: '1', width: '1%', color: '#A52D29' },
        { name: 'Low', value: '1', width: '1%', color: '#D76662' },
      ],
    },
  ];
  crossButton: boolean = false;

  severity: string = '';
  isPatched: any;
  isLoading = false;
  detail: any;
  showSidebar: boolean = false;
  cveId!: string;
  vulnerabilityTitle!: string;
  cveGroupDetails: any[] = [];
  cveDetails: any;
  pageNumber: number = 1;
  pageSize: number = 50;
  hostIP: any;
  showReturnIcon: boolean = false;
  items: MenuItem[] = [];
  reportsData: any[] = [];
  @Input() showDetails: boolean = false;
  @Input() chartDetails: any;
  @Input() parameterData: any;
  @Input() chartType: any;
  @Input() totalCount: any;
  selectedData: any;
  showPopupFlag: boolean = false;
  selectedWorkflowdata: any;
  showBreadcrumbs: boolean = false;
  showCheckBoxes: boolean = false;
  selectedPatches: any[] = [];
  previousScanRefNumber: any;
  ransomwareData: any;
  attackDefend: any;
  exploitCode: any;

  data: any;
  selectedRows: any[] = [];
  selectedFormat: string = '';
  exportButtonIcon: string = 'pi pi-download';
  Types = [
    { name: '.xlsx', code: '.xlsx' },
    { name: '.csv', code: '.csv' },
    { name: '.json', code: '.json' },
    { name: '.pdf', code: '.pdf' },
  ];
  downloadItems: MenuItem[] | undefined;

  columns: SelectItem[] = [];

  _selectedColumns!: any[];
  pieOptions: any;
  selectedRecords: any = {};
  zoneId: number = 1;
  scannerId: number = 1;
  scannerName: string = 'tenable';
  scanner: string = 'tenable';
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  private _subscriptions: Subscription[] = [];
  totalDataCount: any;
  fields: any[] = [];

  selectedFields: any;
  orderBy: any [] = [
    { name: 'Ascending', code: 'ASC' },
    { name: 'Descending', code: 'DESC' },
  ]
  selectedOrder:any = this.orderBy[0];

  searchIpAddress: string = '';
  searchTimeout: any = null;
  showRa: boolean = true;

  activeSearchParamKey: string = '';
  activeSearchValue: string = '';


  constructor(
    public commonService: CommonService,
    private messageService: MessageService,
    private route: ActivatedRoute,
    private loaderService: LoaderService,
    private router: Router,
    public dialogService: DialogService,
    private changeDetection: ChangeDetectorRef
  ) {
    this.route.params.subscribe((p) => (this.pathParam = p['type']));
    this.route.url.subscribe((segments) => {
      this.type = segments[0].path;
      if (this.type !== 'risk') {
        this.showBreadcrumbs = true;
      }
    });

    this.pieOptions = {
      plugins: {
        legend: {
          labels: {},
          display: false,
        },
      },
    };
  }

  public ngOnInit(): void {
    this.transformChartData();
    this.commonService.currentScannerName.subscribe((source) => {
      this.scannerName = source;
    });
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
      const newScanRefNumber = Number(this.commonService.currentRefNumber);
      if (
        newScanRefNumber !== this.previousScanRefNumber ||
        this.zoneId !== this.previousZoneId ||
        this.scannerId !== this.previousScannerId
      ) {
        this.previousScanRefNumber = newScanRefNumber;
        this.previousZoneId = this.zoneId;
        this.previousScannerId = this.scannerId;
        this.model = vulnerability.model;
        this.getDetails();
      }
    });
    this._subscriptions.push(zoneScannerSub); 
    this.columns = this.model[this.type]?.reports
      ? this.model[this.type]?.reports
      : [
          { label: 'IP Address', code: 'hostIP' },
          { label: 'Cve ID', code: 'cveID' },
          { label: 'CyTwin Score', code: 'CyTwinRiskScore' },
          { label: 'Vulnerability Score', code: 'VulnerabilityScore' },
        ];

    this._selectedColumns = [...this.columns];

    this.downloadItems = [
      {
        label: '.xlsx',
        command: () => {
          this.exportToExcel('.xlsx');
        },
      },
      {
        label: '.csv',
        command: () => {
          this.exportToExcel('.csv');
        },
      },
      {
        label: '.pdf',
        command: () => {
          this.exportToExcel('.pdf');
        },
      },
      {
        label: '.json',
        command: () => {
          this.exportToExcel('.json');
        },
      },
    ];

    if (this.showBreadcrumbs) {
      this.updateItems();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['type'] && changes['type'].previousValue !== changes['type'].currentValue) {
      this.searchIpAddress = '';
      this.activeSearchParamKey = ''; 
      this.activeSearchValue = ''; 
    }
    this.selectedFields = [];
    this.selectedOrder = this.orderBy[0]
    if(this.type === 'host'){
      this.fields = fieldsHost
    }else if(this.type === 'uploadList'){
      this.fields = fieldsVuln
    }else if(this.type === 'cve'){
      this.fields = fieldsVuln
    }else if(this.type === 'kev'){
      this.fields = fieldsVuln
    }else if(this.type === 'cwe'){
      this.fields = fieldsCWE
    }else if(this.type === 'vuln-severity'){
      this.fields = fieldsVuln
    }else if(this.type === 'sankey-vuln-severity'){
      this.fields = fieldsSankeyVuln
    }else if(this.type === 'sankey-upload-severity'){
      this.fields = fieldsSankeyVuln
    }else if(this.type === 'aes'){
      this.fields = fieldsVuln
    }else if(this.type === 'unique-vuln'){
      this.fields = fieldsUniqueVuln
    }else if(this.type === 'vulnbyos'){
      this.fields = fieldsVuln
    }else if(this.type === 'top-5'){
      this.fields = fieldsTop5
    }else if(this.type === 'autoHost'){
      this.fields = fieldsAutoHost
    }
        
    this.transformChartData();
    if (
      changes['showDetails'] &&
      changes['showDetails'].currentValue != this.showDetails
    ) {
      this.showDetails = changes['showDetails'].currentValue;
    }

    if (
      changes['type'] &&
      changes['type'].currentValue != changes['type'].previousValue &&
      changes['type'].previousValue !== undefined &&
      !changes['pathParam']
    ) {
      this.listData = [];
      this.pageNumber = 1;
      this.getDetails();
    }

    if (
      changes['pathParam'] &&
      changes['pathParam'].previousValue &&
      changes['pathParam'].currentValue !== changes['pathParam'].previousValue
    ) {
      this.listData = [];
      this.pageNumber = 1;
      this.getDetails();
    }
  }

  //Breadcrumb
  updateItems() {
    const urlSegments = this.router.url.split('/').filter((segment) => segment);
    let path = '/cytwin/landing-page';
    for (const segment of urlSegments) {
      path += `/${segment}`;
      switch (segment) {
        case 'host':
          this.updateBreadCrumb({
            label: 'Host List',
            command: () => this.changeDisplay('host'),
          });
          break;
        case 'cwe':
          this.updateBreadCrumb({
            label: 'CWE List',
            command: () => this.changeDisplay('cwe'),
          });
          break;
        case 'cve':
          this.updateBreadCrumb({
            label: 'Scanner Vuln List',
            command: () => this.changeDisplay('cve'),
          });
          break;
        case 'top-5':
          this.updateBreadCrumb({
            label: 'Top 5',
            command: () => this.changeDisplay('top-5'),
          });
          break;
        case 'kev':
          this.updateBreadCrumb({
            label: 'KEV List',
            command: () => this.changeDisplay('kev'),
          });
          break;
        case 'Severity':
          this.updateBreadCrumb({
            label: 'Severity List',
            command: () => this.changeDisplay('Severity'),
          });
          break;
        case 'vulnbyos':
          this.updateBreadCrumb({
            label: 'OS Vulnerability List',
            command: () => this.changeDisplay('vulnbyos'),
          });
          break;
        case 'cvss':
          this.updateBreadCrumb({
            label: 'CVSS List',
            command: () => this.changeDisplay('cvss'),
          });
          break;
        case 'epss':
          this.updateBreadCrumb({
            label: 'EPSS List',
            command: () => this.changeDisplay('epss'),
          });
          break;
        case 'unique-vuln':
          this.updateBreadCrumb({
            label: 'Unique Vulnerability List',
            command: () => this.changeDisplay('epss'),
          });
          break;
        case 'vuln-severity':
          this.updateBreadCrumb({
            label: 'Vulnerability Severity',
            command: () => this.changeDisplay('vuln-severity'),
          });
          break;
        case 'uploadList':
          this.updateBreadCrumb({
            label: 'Total Vulnerability List',
            command: () => this.changeDisplay('uploadList'),
          });
          break;
        default:
          break;
      }
    }
  }

  onChangeField(event: any) {
    this.listData = [];
    let fieldCode = this.selectedFields && this.selectedFields.code ? this.selectedFields.code : null;
    const orderCode = this.selectedOrder && this.selectedOrder.code ? this.selectedOrder.code : (typeof this.selectedOrder === 'string' ? this.selectedOrder : null);

    
    if (!fieldCode || !orderCode) {
      this.pageNumber = 1;
      this.getDetails();
      return;
    }

    
    let sendSortToBackend = true;
    if (this.type === 'top-5' && (fieldCode === 'vulnerabilityCount' || fieldCode === 'Severity')) {
      sendSortToBackend = false;
    }

    switch (this.type) {
      case 'host':
        this.getHostList(undefined, fieldCode, orderCode);
        break;
      case 'uploadList':
        this.getUploadedVulnList(undefined, fieldCode, orderCode);
        break;
      case 'cve':
        this.getCveData(undefined, fieldCode, orderCode);
        break;
      case 'kev':
        this.getKevList(undefined, fieldCode, orderCode);
        break;
      case 'cwe':
        this.getCWEList(undefined, fieldCode, orderCode);
        break;
      case 'vuln-severity':
        this.getVulnListBySeverity(undefined, fieldCode, orderCode);
        break;
      case 'sankey-vuln-severity':
        this.getsankeyListBySeverity(undefined, fieldCode, orderCode);
        break;
      case 'sankey-upload-severity':
        this.getUploadListBySeverity(undefined, fieldCode, orderCode);
        break;
      case 'aes':
        this.getPrioritisedList(undefined, fieldCode, orderCode);
        break;
      case 'unique-vuln':
        this.getUniqueSeverityDetails(undefined, fieldCode, orderCode);
        break;
      case 'vulnbyos':
        this.getVulnByOsList(undefined, fieldCode, orderCode);
        break;
      case 'top-5':
        this.getHostDetails(fieldCode, orderCode, sendSortToBackend);
        break;
      case 'autoHost':
        this.getAutoHostList(undefined, fieldCode, orderCode);
        break;
      default:
        this.getDetails();
        break;
    }
  }

  onClearField(){
    this.selectedFields = null
    this.selectedOrder  = null
    this.getDetails();
  }

  getDetails() {
    if (this.isLoading) return;
    switch (this.type) {
      case 'top-5':
        this.getHostDetails();
        break;
      case 'cve':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getCveData(undefined,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getCveData();
        }
        break;
      case 'kev':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getKevList(undefined,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getKevList();
        }
        break;
      case 'Severity':
        this.getCveData();
        break;
      case 'epss':
        this.getEpssData();
        break;
      case 'cwe':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getCWEList(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getCWEList();
        }
        break;
      case 'owasp':
        this.getOwaspList();
        break;
      case 'host':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getHostList(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getHostList();
        }
        break;
      case 'unique-vuln':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getUniqueSeverityDetails(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getUniqueSeverityDetails();
        }
        break;
      case 'vuln-severity':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getVulnListBySeverity(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getVulnListBySeverity();
        }
        break;
      case 'vulnbyos':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getVulnByOsList(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getVulnByOsList();
        }
        break;
      case 'uploadList':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getUploadedVulnList(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getUploadedVulnList();
        }
        break;
      case 'autoHost':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getAutoHostList(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getAutoHostList();
        }
        break;
      case 'eyAutoHost':
        this.getEyAutoHostList();
        break;
      case 'tapHostname':
        this.getTapHostnameList();
        break;
      case 'tapHostMacList':
        this.getTapMacList();
        break;
      case 'tapMacList':
        this.getAutoHostList();
        break;
      case 'autoVulnerabilityList':
        this.getAutoVulnerabilityList();
        break;
      case 'sankey-vuln-severity':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getsankeyListBySeverity(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getsankeyListBySeverity();
        }
        break;
      case 'sankey-upload-severity':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getUploadListBySeverity(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getUploadListBySeverity();
        }
        break;
      case 'aes':
        if(this.selectedFields?.code != null && this.selectedOrder?.code != null){
          this.getPrioritisedList(this.pageSize,this.selectedFields.code,this.selectedOrder.code)
        }else{
          this.getPrioritisedList();
        }
        break;
    }
  }

  onScroll(event: any) {
    const scrollPosition = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;
    if (scrollPosition + clientHeight >= scrollHeight - 50) {
      if (!this.isLoading && this.listData.length < this.totalRecords) {
        this.pageNumber++;
        this.getDetails();
      }
    }
  }

  onListSearch(event: SearchEvent): void {
    this.activeSearchParamKey = event.paramKey;
    this.activeSearchValue = event.value;
    this.listData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.getDetails();
  }

  onListSearchClear(): void {
    this.activeSearchParamKey = '';
    this.activeSearchValue = '';
    this.listData = [];
    this.pageNumber = 1;
    this.totalRecords = 0;
    this.getDetails();
  }

  private buildSearchPayload(): Record<string, string> {
    const payload: Record<string, string> = {};
    if (this.activeSearchParamKey && this.activeSearchValue.trim()) {
      payload[this.activeSearchParamKey] = this.activeSearchValue.trim();
    }
    return payload;
  }

  handleChartData(event: any) {
    if (this.chartDetails && this.parameterData) {
      switch (this.type) {
        case 'vuln-severity':
          this.pathParam = this.parameterData[event.element.index].Severity;
          this.getVulnListBySeverity();
          break;
        case 'unique-vuln':
          this.pathParam = this.parameterData[event.element.index].Severity;
          this.getUniqueSeverityDetails();
          break;
        case 'vulnbyos':
          this.pathParam = this.parameterData[event.element.index].OsType;
          this.getVulnByOsList();
          break;
        default:
          break;
      }
    }
  }

  getDotColor(parameter: string): string {
    switch (parameter) {
      case 'Critical':
        return '#ef4444';
      case 'High':
        return '#f97316';
      case 'Medium':
        return '#f9c816';
      case 'Low':
        return '#22c55e';
      case 'Negligible':
        return '#0072BB';
      case 'Unknown':
        return '#474747';
      case 'None':
        return '#7F8487';
      default:
        return '#000000';
    }
  }

  handleLabelSelect(selectedData: any) {
    this.selectedSeverity = selectedData.Severity;
    this.selectedData = selectedData;
    this.pathParam = '';
    this.pageNumber = 1;
    this.listData = [];

    if (selectedData === 'total') {
      this.listTitle = 'Total Unique Vulnerability';
    } else if (this.type === 'vulnbyos' && selectedData.OsType) {
      this.listTitle = `Unique Vulnerability List: ${selectedData.OsType}`;
    } else if (selectedData.Severity) {
      this.listTitle = `Unique Vulnerability List: ${selectedData.Severity}`;
    } else {
      this.listTitle = 'Unique Vulnerability List';
    }

    switch (this.type) {
      case 'vuln-severity':
        if (selectedData === 'Total') {
          this.pathParam = '';
        } else {
          this.pathParam = selectedData.Severity;
        }

        this.getVulnListBySeverity();
        break;
      case 'unique-vuln':
        if (selectedData === 'Total') {
          this.pathParam = '';
        } else {
          this.pathParam = selectedData.Severity;
        }

        this.getUniqueSeverityDetails();
        break;
      case 'vulnbyos':
        if (selectedData === 'Total') {
          this.pathParam = '';
        } else {
          this.pathParam = selectedData.OsType;
        }

        this.getVulnByOsList();
        break;
      default:
        break;
    }
  }

  getEyAutoHostList(pageSize?: number) {
    this.loaderService.show();
    const payload = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'autoHostListEy', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getTapHostnameList(pageSize?: number) {
    this.loaderService.show();
    const payload = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'tapHostNameList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getTapMacList(pageSize?: number) {
    this.loaderService.show();
    const payload = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'tapHostMacList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          console.log(err);
          this.loaderService.hide();
        }
      );
  }

  getCveData(pageSize?: number,field?:String,order?:String) {
    this.isLoading = true;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'groupedVulnList', payload)
      .subscribe(
        (res: any) => {
          this.errorLoadingListData = false;
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            (this.isLoading = false),
              (this.listData = [...this.listData, ...res.payload]);
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
          this.loaderService.hide();
        },
        (err: any) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
          this.errorLoadingListData = true;
        }
      );
  }

  getHeaderStyle(header: string): any {
    switch (header) {
      case 'Host IP':
        return { width: '1%' };
      case 'Vulnerability Title':
        return { width: '20%' };
      default:
        return {};
    }
  }

  getsankeyListBySeverity(pageSize?: number, field?:String, order?:String) {
    this.loaderService.show();
    this.totalRecords = 0;
    this.selectedSeverity = this.pathParam;
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      severity: this.pathParam ? this.pathParam : '',
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', payload)
      .subscribe(
        (res) => {
          this.loaderService.hide();
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  getUploadListBySeverity(pageSize?: number, field?:String, order?:String) {
    this.isLoading = true;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      severity: this.pathParam ? this.pathParam : '',
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnChartUploadList', payload)
      .subscribe(
        (res: any) => {          
          if (pageSize) {
            this.reportsData = res.result;
            this.exportToExcel(this.selectedFormat);
          }
          else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.result];
            this.changeDetection.markForCheck();
            this.totalRecords = res.totalCount[0].Count;
            this.loaderService.hide();
          }
        },
        (err: any) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getPrioritisedList(pageSize?: number, field?:String, order?:String) {
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'aesList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  getAutoVulnerabilityList(pageSize?: number) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'autoHostVulnerableList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: pageSize ? pageSize : this.pageSize,
      })
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getAutoHostList(pageSize?: number, field?: String, order?: String) {
    this.isLoading = true;
    this.showRa = false;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    };

    if (this.searchIpAddress && this.searchIpAddress.trim() !== '') {
      payload.hostIp = this.searchIpAddress.trim();
    }

    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'autoHostList', payload)
      .subscribe(
        (res: any) => {
          this.isLoading = false;
          this.listData = [...this.listData, ...res.payload];
          this.changeDetection.markForCheck();
          this.totalRecords = res.netCount;
          this.loaderService.hide();
        },
        (err: any) => {
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  getUploadedVulnList(pageSize?: number,field?:String,order?:String) {
    this.isLoading = true;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(), 
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnChartUploadList', payload)
      .subscribe(
        (res: any) => {
          this.isLoading = false;
          this.listData = [...this.listData, ...res.result];
          this.changeDetection.markForCheck();
          this.totalRecords = res.totalCount;
          this.loaderService.hide();
        },
        (err: any) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getHostDetails(field?:String,order?:String, sendSortToBackend: boolean = true) {
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      topcount: 5,
      ...this.buildSearchPayload(),
    }

    if (field && field.trim() !== '' && order && order.trim() !== '' && sendSortToBackend) {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'top5HostChartData', payload)
      .subscribe(
        (res) => {
          this.isLoading = false;
          let payloadData = Array.isArray(res.payload) ? res.payload : [];

          
          if (field && field.trim() !== '' && order && order.trim() !== '' && payloadData.length) {
            const f = String(field);
            const ord = String(order).toUpperCase();

            if (f === 'vulnerabilityCount') {
              payloadData.sort((a: any, b: any) => {
                const A = Number(a[f]) || 0;
                const B = Number(b[f]) || 0;
                return ord === 'ASC' ? A - B : B - A;
              });
            } else if (f.toLowerCase() === 'severity') {
              const rank: any = { Critical: 5, High: 4, Medium: 3, Low: 2, None: 1, Negligible: 0, Unknown: 0 };
              payloadData.sort((a: any, b: any) => {
                const aval = (a[f] ?? a['Severity'] ?? a['severity']) || '';
                const bval = (b[f] ?? b['Severity'] ?? b['severity']) || '';
                const ra = rank[String(aval)] ?? 0;
                const rb = rank[String(bval)] ?? 0;
                return ord === 'ASC' ? ra - rb : rb - ra;
              });
            }
          }

          this.listData = payloadData;
          this.changeDetection.markForCheck();
          this.totalRecords = res.netCount;
          this.loaderService.hide();
        },
        (err) => {
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  getUniqueSeverityDetails(pageSize?: number,field?:String,order?:String) {
    this.totalRecords = 0;
    let queryParams: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(), 
    };
    if (this.pathParam) {
      queryParams.severity = this.pathParam;
    }
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      queryParams.sortField = field;
      queryParams.sortOrder = order;
    }
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'uniqueList', queryParams)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = [];
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  getUniqueVulnList() {
    this.loaderService.show();
    const payload = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      ...this.buildSearchPayload(),
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'uniqueList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
      })
      .subscribe(
        (res) => {
          this.isLoading = false;
          this.listData = [];
          this.listData = [...this.listData, ...res.payload];
          this.totalRecords = res.netCount;
          this.changeDetection.markForCheck();
          this.loaderService.hide();
        },
        (err) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getVulnListBySeverity(pageSize?: number,field?:String,order?:String) {
    this.loaderService.show();
    this.totalRecords = 0;
    this.selectedSeverity = this.pathParam;
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      severity: this.pathParam ? this.pathParam : '',
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }

    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnerabilityList', payload)
      .subscribe(
        (res) => {
          this.loaderService.hide();
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.loaderService.hide();
        }
      );
  }

  getVulnByOsList(pageSize?: number, field?:String,order?:String) {
    this.loaderService.show();
    let payload: any = {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        ostype: this.pathParam,
        pageNumber: this.pageNumber,
        pageSize: pageSize ? pageSize : this.pageSize,
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'OsVulnList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.loaderService.hide();
            this.changeDetection.markForCheck();
            this.totalRecords = res.netCount;
          }
        },
        (err) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getKevList(pageSize?: number,field?:String,order?:String) {
    this.isLoading = true;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(),
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'kevList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

 getHostList(pageSize?: number, field?: String, order?: String) {
    this.isLoading = true;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(), 
    };
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'hostList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          this.loaderService.hide();
        }
      );
  }

  getCWEList(pageSize?: number,field?:String,order?:String) {
    this.isLoading = true;
    this.loaderService.show();
    let payload: any = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
    }
     
    if (field && field.trim() !== '' && order && order.trim() !== '') {
      payload.sortField = field;
      payload.sortOrder = order;
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cweList',payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];

            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getOwaspList(pageSize?: number) {
    this.loaderService.show();
    const payload = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(), 
    };
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'owaspList', payload)
      .subscribe(
        (res) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.isLoading = false;
            this.listData = [...this.listData, ...res.payload];
            this.totalRecords = res.netCount;
            this.changeDetection.markForCheck();
            this.loaderService.hide();
          }
        },
        (err) => {
          this.isLoading = false;

          this.loaderService.hide();
        }
      );
  }

  getVulnDetailedData(product: any) {
    switch (this.type) {
      case 'kev':
        this.router.navigate([
          `/cytwin/vulnerabilities/kev/detail/${product.hostIP}`,
        ]);

        break;
    }
  }

  routeToDetail(product: any, isCve: boolean, key: string) {
    if (this.type == 'autoHost' || this.type == 'sshActive') {
      this.pathParam = product[key];
      this.openPopUp();
      return;
    }
    if (isCve) {
      if (this.scanner === 'tenable') {
        this.vulnerabilityTitle = product[key];
        this.pathParam = product[key];
        this.getSidebarDetails();
        this.getSidebarExploitCode();
        this.getSidebarRansomDetails();
        this.getSidebarAttackDefend();
        this.changeDetection.markForCheck();
      } else if (this.scanner === 'grype') {
        this.vulnerabilityTitle = product[key];
        this.pathParam = product[key];
        this.getSidebarDetails();
        this.getSidebarExploitCode();
        this.getSidebarRansomDetails();
        this.getSidebarAttackDefend();
        this.changeDetection.markForCheck();
      }
    } else {
      this.showDetails = true;
      this.crossButton = true;
      this.pathParam = product[key];
      if (this.showBreadcrumbs) {
        this.items = [...this.items, { label: 'Asset Details' }];
      } else {
        this.changeDetail.emit(true);
      }
    }
  }

  openPopUp() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'getInv')
      .subscribe((res: any) => {
        this.loaderService.hide();
        this.dialogService.open(ConfigPopupComponent, {
          data: {
            details: res.payload, 
            ipAddress: this.pathParam  
          },
          width: '40vw',
          contentStyle: { overflow: 'auto' },
        });
      });
  }

  getSidebarDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'cve',
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getSidebarRansomDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'ransomware',
      })
      .subscribe(
        (res: any) => {
          this.ransomwareData = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getSidebarExploitCode() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        type: 'exploitCode',
      })
      .subscribe(
        (res: any) => {
          this.exploitCode = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getSidebarAttackDefend() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'attackDefendByHostIp', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        hostip: this.pathParam,
      })
      .subscribe(
        (res: any) => {
          this.attackDefend = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getCveDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'sideBarDetailsRansomware', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
        cve: this.cveId,
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getCveGroupDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'vulnTitleSideBar', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        vulgroupname: this.vulnerabilityTitle,
      })
      .subscribe(
        (res: any) => {
          this.cveGroupDetails = res?.payload;
          this.loaderService.hide();
          this.showSidebar = true;
          this.changeDetection.markForCheck();
        },
        (err) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  onPageChange(event: any) {
    let currentPage = this.pageNumber;
    let currentPageSize = this.pageSize;
    this.pageNumber = event.first / event.rows + 1;
    this.pageSize = event.rows;
    if (this.pageNumber !== currentPage || this.pageSize !== currentPageSize) {
      this.getDetails();
    }
  }

  getCvssData(pageSize?: number) {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'cvssList', {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        pageNumber: this.pageNumber,
        pageSize: pageSize ? pageSize : this.pageSize,
      })
      .subscribe(
        (res: any) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.listData = res.payload;
            this.totalRecords = res.netCount;
            this.loaderService.hide();
          }
        },
        (err: any) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  getEpssData(pageSize?: number) {
    this.loaderService.show();
    const payload = {
      zoneId: this.zoneId,
      scannerId: this.scannerId,
      pageNumber: this.pageNumber,
      pageSize: pageSize ? pageSize : this.pageSize,
      ...this.buildSearchPayload(), 
    }
    this.commonService
      .commonApiMethod('assetUrl', 'GET', 'epssList', payload)
      .subscribe(
        (res: any) => {
          if (pageSize) {
            this.reportsData = res.payload;
            this.exportToExcel(this.selectedFormat);
          } else {
            this.listData = res.payload;
            this.totalRecords = res.netCount;
            this.loaderService.hide();
          }
        },
        (err: any) => {
          // TODO: Add error message
          this.loaderService.hide();
        }
      );
  }

  onSelectedData(data: any) {
    this.selectedWorkflowdata = data;
    this.navigateToWorkflow(this.selectedWorkflowdata); // Navigate to workflow with the selected data
  }

  navigateToWorkflow(data: any) {
    this.router.navigate(['/cytwin/workflow/create'], { queryParams: data });
  }

  changeDisplay(show: string) {
    if (show === 'landing-page') {
      this.items = [];
    } else {
      if (this.showDetails) {
        this.items.pop();
        this.showDetails = false;
      }
    }
  }

  updateBreadCrumb(item: MenuItem) {
    this.items = [
      {
        label: 'Dashboard',
        routerLink: '/cytwin/landing-page',
      },
      item,
    ];
  }

  get selectedColumns(): any[] {
    return this._selectedColumns;
  }

  set selectedColumns(val: any[]) {
    this._selectedColumns = this.columns.filter((col) => val.includes(col));
  }

  toggleExportButton() {
    this.exportButtonIcon = 'pi pi-download';
  }

  exportToExcel(selectedFormat: string) {
    this.selectedFormat = selectedFormat;

    if (!this.reportsData?.length) {
      switch (this.type) {
        case 'cve':
          this.getCveData(this.totalRecords);
          break;
        case 'kev':
          this.getKevList(this.totalRecords);
          break;
        case 'host':
          this.getHostList(this.totalRecords);
          break;
        case 'cwe':
          this.getCWEList(this.totalRecords);
          break;
        case 'cvss':
          this.getCvssData(this.totalRecords);
          break;
        case 'epss':
          this.getEpssData(this.totalRecords);
          break;
        case 'severity':
          this.getCveData(this.totalRecords);
          break;
        case 'owasp':
          this.getOwaspList(this.totalRecords);
          break;
        case 'unique-vuln':
          this.getUniqueSeverityDetails(this.totalRecords);
          break;
        case 'vuln-severity':
          this.getVulnListBySeverity(this.totalRecords);
          break;
        case 'vulnbyos':
          this.getVulnByOsList(this.totalRecords);
          break;
        default:
          return;
      }
      return;
    }

    this.commonService.downloadReport(
      this.reportsData,
      this._selectedColumns,
      selectedFormat,
      this.type
    );

    this.loaderService.hide();
  }

  showPopup() {
    if (!this.selectedPatches || this.selectedPatches.length === 0) {
      this.messageService.add({
        key: 'checkbox',
        severity: 'warn',
        summary: 'Warning',
        detail: 'You must select at least one item to create a ticket.',
      });
      return;
    }
    this.dialogService
      .open(PopupComponentComponent, {
        header: 'Select Parameters',
        closable: true,
        data: {
          selectedPatches: this.selectedPatches,
        },
      })
      .onClose.subscribe(() => {
        this.showCheckBoxes = false;
      });
  }

  showCheckBox() {
    this.showCheckBoxes = true;
    this.selectedPatches = [];
  }

  onSelectionChange(event: any): void {
    this.changeDetection.detectChanges();
  }

  selectRA(index: number, ischeck: CheckboxChangeEvent) {
    if (ischeck.checked?.length) {
      this.selectedRecords[index] = this.listData[index];
    } else {
      delete this.selectedRecords[index];
    }
  }

  showRiskPopup() {
    this.dialogService
      .open(RiskPopupComponent, {
        header: 'Risk Acceptance',
        width: '70vw',
        height: '65vh',
        closable: true,
        data: Object.values(this.selectedRecords),
      })
      .onClose.subscribe(() => {
        this.showCheckBoxes = false;
      });
  }

  goBack() {
    this.closeList.emit();
  }

  backToList() {
    this.crossButton = false;
    this.showDetails = false;
    this.changeDetail.emit(false);
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }

  transformChartData(): void {
    if (!this.parameterData || !this.chartDetails) return;

    this.totalCount = this.parameterData.reduce(
      (sum: number, item: any) => sum + (item.Count || 0),
      0
    );

    // Extract severity names from labels if needed
    const extractedLabels = this.chartDetails.labels.map(
      (label: string) => label.split(':')[0]
    );

    // Map legends correctly
    this.legends = this.parameterData.map((item: any, index: number) => ({
      name: item.Severity || extractedLabels[index] || 'Unknown',
      color: this.chartDetails.datasets[0]?.backgroundColor[index] || '#ccc',
    }));

    // Map chart data correctly
    this.chartData = [
      {
        label: 'Bar Three',
        categories: this.parameterData.map((item: any, index: number) => ({
          name: item.Severity || extractedLabels[index] || 'Unknown',
          value: item.Count,
          width: ((item.Count / this.totalCount) * 100).toFixed(2),
          color:
            this.chartDetails.datasets[0]?.backgroundColor[index] || '#ccc',
        })),
      },
    ];
  }
  downloadPDF(): void {
    this.isdownloading = true;

    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true, // Keep the toast open until the process is complete
    });

    setTimeout(() => {
      const pdf = new jsPDF('p', 'mm', 'a4');
      let currentY = 0;
      const pageHeight = 297; // A4 height in mm

      const captureDiv = (): Promise<void> => {
        return new Promise((resolve, reject) => {
          const data = document.getElementById('ListTable');
          if (!data) {
            reject('ListTable element not found');
            return;
          }

          html2canvas(data, {
            scrollX: 0,
            scrollY: -window.scrollY,
            useCORS: true,
          })
            .then((canvas) => {
              const imgData = canvas.toDataURL('image/png');
              const imgWidth = 210;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;

              pdf.addImage(imgData, 'PNG', 0, currentY, imgWidth, imgHeight);
              currentY += imgHeight;
              resolve();
            })
            .catch((error) => reject(error));
        });
      };

      const captureTable = (): Promise<void> => {
        return new Promise<void>((resolve, reject) => {
          const originalPageSize = this.pageSize;
          const totalRecords = this.totalRecords;

          this.pageSize = totalRecords;
          const event = {
            first: 0,
            rows: totalRecords,
            lazyEvent: {},
          };
          this.onPageChange(event);

          setTimeout(() => {
            const table = document.querySelector(
              '.p-datatable-wrapper'
            ) as HTMLElement;
            if (!table) {
              reject('Table not found');
              return;
            }

            html2canvas(table, {
              scrollX: 0,
              scrollY: -window.scrollY,
              useCORS: true,
            })
              .then((canvas) => {
                const imgWidth = 210;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                const sliceHeight = 87;

                let currentHeight = 0;
                while (currentHeight < canvas.height) {
                  const slicePixelHeight = Math.min(
                    (sliceHeight * canvas.height) / imgHeight,
                    canvas.height - currentHeight
                  );

                  const sliceCanvas = document.createElement('canvas');
                  sliceCanvas.width = canvas.width;
                  sliceCanvas.height = slicePixelHeight;
                  const sliceCtx = sliceCanvas.getContext('2d')!;
                  sliceCtx.drawImage(
                    canvas,
                    0,
                    currentHeight,
                    canvas.width,
                    slicePixelHeight,
                    0,
                    0,
                    sliceCanvas.width,
                    sliceCanvas.height
                  );

                  const imgData = sliceCanvas.toDataURL('image/png');
                  const sliceMMHeight =
                    (slicePixelHeight * imgHeight) / canvas.height;

                  if (currentY + sliceMMHeight > pageHeight) {
                    pdf.addPage();
                    currentY = 0;
                  }

                  pdf.addImage(
                    imgData,
                    'PNG',
                    0,
                    currentY,
                    imgWidth,
                    sliceMMHeight
                  );
                  currentY += sliceMMHeight;

                  currentHeight += slicePixelHeight;
                }

                this.pageSize = originalPageSize;
                this.onPageChange({
                  first: 0,
                  rows: originalPageSize,
                  lazyEvent: {},
                });

                resolve();
              })
              .catch((error) => reject(error));
          }, 1000);
        });
      };

      const captureTablePages = async (): Promise<void> => {
        await captureTable();
      };

      captureDiv()
        .then(() => captureTablePages())
        .then(() => {
          pdf.save('AssetDetails.pdf');
          this.isdownloading = false;

          this.messageService.clear('downloadToast'); // Remove loading toast
          this.messageService.add({
            key: 'downloadToast',
            severity: 'success',
            summary: 'Download Complete',
            detail: 'Your PDF has been downloaded successfully.',
            life: 3000,
          });
        })
        .catch((error) => {
          this.isdownloading = false;
          this.messageService.clear('downloadToast'); // Remove loading toast
          this.messageService.add({
            key: 'downloadToast',
            severity: 'error',
            summary: 'Download Failed',
            detail: 'An error occurred while downloading the PDF.',
            life: 3000,
          });
        });
    });
  }
}
