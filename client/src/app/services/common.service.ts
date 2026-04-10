import { DatePipe } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
// import { environment } from '../../environments/environment.development';
import { NgZone } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MessageService } from 'primeng/api';
import { EnvService } from '../services/env.services';
import { apiEndpoints } from '../shared/constants/endpoints';

@Injectable({
  providedIn: 'root',
})
/**
 * Common service
 */
export class CommonService {
  downloadPage: string = '';
  private cancelPendingRequests$ = new Subject<void>();
  public assetURL = this.envService.get('assetUrl');
  private rbvmURL = this.envService.get('rbvmUrl');
  private botURL = this.envService.get('botUrl');
  private aiURL = this.envService.get('aiUrl');
  private netUrl = this.envService.get('netUrl');
  private sentUrl = this.envService.get('sentUrl');
  private testaiUrl = this.envService.get('testaiUrl');
  private crqUrl = this.envService.get('crqUrl');
  private openBasToken = this.envService.get('openBasAuth');

  public currentZone: BehaviorSubject<any> = new BehaviorSubject(
    localStorage.getItem('zoneId') || '1',
  );
  public currentScanner = localStorage.getItem('scannerId') || '1';
  public currentRefNumber = this.getItem('scanRefNumber') || '0';
  public currentScannerName: BehaviorSubject<any> = new BehaviorSubject(
    localStorage.getItem('scannerName') || 'tenable',
  );
  public currentDatasource: BehaviorSubject<any> = new BehaviorSubject(
    localStorage.getItem('dataSource') || 'tenable',
  );
  public showSidebarSubject: BehaviorSubject<boolean> =
    new BehaviorSubject<boolean>(false);
  public isCsvData: boolean = JSON.parse(
    localStorage.getItem('csvData') || 'false',
  );
  private scanner: string = 'tenable';
  private datasource: { [key: string]: { [key: string]: string } } = {
    tenable: {
      atdIpDetails: '/data/get-associated-cve-list-by-host-ip',
      ttpDetailsByCcveId: '/data/get-attack-ttp-by-cve-id',
      ttpDetailsByAttackId: '/TTP/defendttpdetailsbyattacktechid',
    },
    grype: {
      atdIpDetails: '/TTP/associatedcvelistbyhostip',
      ttpDetailsByCcveId: '/TTP/attackttpdetailsbycveid',
      ttpDetailsByAttackId: '/TTP/defendttpdetailsbyattacktechid',
    },
    qualys: {},
  };
  public showList: BehaviorSubject<any> = new BehaviorSubject(false);
  public showDetails: BehaviorSubject<any> = new BehaviorSubject(false);
  public crumbList: BehaviorSubject<any> = new BehaviorSubject([]);
  public isCSVData: any = false;
  public showSessionExpired: BehaviorSubject<boolean> =
    new BehaviorSubject<boolean>(false);

  constructor(
    private http: HttpClient,
    private datepipe: DatePipe,
    private messageService: MessageService,
    private zone: NgZone,
    private envService: EnvService,
  ) {
    this.currentDatasource.subscribe((source: string) => {
      this.scanner = source;
    });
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

  getEndpointUrl(endpointName: string): string {
    // const currentSource = this.currentDatasource as 'tenable' | 'grype' ;
    let currentSource = 'tenable';
    this.currentDatasource.subscribe((source: string) => {
      currentSource = source;
    });
    const endpoint = this.datasource[currentSource][endpointName];
    if (!endpoint) {
      throw new Error(
        `Endpoint ${endpointName} not found for data source ${currentSource}`,
      );
    }
    return `${endpoint}`;
  }

  login(formVal: { email_id: string; password: string }): Observable<any> {
    return this.http.post(`${this.assetURL}/login`, formVal);
  }

  submitOtp(formVal: { email_id: string; otp: string }): Observable<any> {
    return this.http.post(`${this.assetURL}/verify-otp`, formVal);
  }

  getItem(key: string): string | null {
    return localStorage.getItem(key);
  }

  setItem(key: string, value: string): void {
    localStorage.setItem(key, value);
  }

  removeSessionItem(key: string): void {
    localStorage.removeItem(key);
  }

  clearStorage() {
    sessionStorage.clear();
    localStorage.clear();
  }

  logout(): Observable<any> {
    const id = localStorage.getItem('id');
    return this.http.post(`${this.assetURL}/logout`, { user_id: id });
  }

  user(userData: any): Observable<any> {
    return this.http.post(`${this.assetURL}/user`, userData);
  }

  deleteUser(id: string | null): Observable<any> {
    return this.http.delete(`${this.assetURL}/user/${id}`);
  }

  public cancelPendingRequests(): void {
    this.cancelPendingRequests$.next();
  }

  public onCancelPendingRequests(): Observable<void> {
    return this.cancelPendingRequests$.asObservable();
  }

  storeRole(roleName: string) {
    this.setItem('role', roleName);
  }

  getRole(): string | null {
    const getRole = this.getItem('role');
    return getRole;
  }

  getSoftwareData() {
    return of([]);
  }

  getATDIPDetails(hostIP: string): Observable<any> {
    const endpoint = this.getEndpointUrl('atdIpDetails');
    return this.http.get(`${this.rbvmURL}${endpoint}?hostip=${hostIP}`);
  }

  getATDCVEDetails(CVE: string): Observable<any> {
    const endpoint = this.getEndpointUrl('ttpDetailsByCcveId');
    return this.http.get(`${this.rbvmURL}${endpoint}?cveid=${CVE}`);
  }

  getATDAttackDetails(AttackTechID: string): Observable<any> {
    const endpoint = this.getEndpointUrl('ttpDetailsByAttackId');
    return this.http.get(
      `${this.rbvmURL}${endpoint}?attacktechniqueid=${AttackTechID}`,
    );
  }

  downloadReport(
    rawReportsData: any,
    reportsColumn: any,
    reportType = '.pdf',
    reportName = 'Reoprt',
  ) {
    let reportsData = rawReportsData.map((row: any) => {
      let rowData: any = {};
      reportsColumn.forEach((element: any) => {
        rowData[element.code] = row[element.code];
      });
      return rowData;
    });
    if (reportType === '.csv') {
      const csvData = reportsData.map((row: any) => {
        return reportsColumn.map((col: any) => row[col.code]).join(',');
      });
      const csvString =
        reportsColumn.map((col: any) => col.label).join(',') +
        '\n' +
        csvData.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv' });
      const fileName = `${reportName}.csv`;
      saveAs(blob, fileName);
    } else if (reportType === '.xlsx') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Sheet1');
      // Add Column Headers
      worksheet.columns = reportsColumn.map((col: any) => ({
        header: col.label,
        key: col.code,
        width: 20,
      }));

      // Apply Styling to Headers
      worksheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF0070C0' }, // Blue background
        };
      });

      // Add Data Rows
      reportsData.forEach((row: any) => worksheet.addRow(row));

      // Generate Excel and Download
      workbook.xlsx.writeBuffer().then((buffer) => {
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        saveAs(blob, `${reportName}.xlsx`);
      });
    } else if (reportType === '.json') {
      const jsonString = JSON.stringify(reportsData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const fileName = `${reportName}.json`;
      saveAs(blob, fileName);
    } else if (reportType === '.pdf') {
      const doc = new jsPDF();
      let pageNumber = 1;

      const logo = 'assets/images/EY-logo-black.png';
      const logoWidth = 10;
      const logoHeight = 10;
      const logoX = 10;
      const logoY = 10;
      const headingOffset = 50;
      const marginTop = logoY + logoHeight + 10;

      doc.addImage(logo, 'PNG', logoX, logoY, logoWidth, logoHeight);
      const pageWidth = doc.internal.pageSize.width;
      const headingText = reportName;
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      const headingWidth = doc.getTextWidth(headingText);
      const headingX = (pageWidth - headingWidth) / 2;
      doc.text(headingText, headingX, logoY + logoHeight / 2 + 5);

      let exportColumns = reportsColumn.map((col: any) => ({
        header: col.label,
        dataKey: col.code,
      }));

      autoTable(doc, {
        columns: [{ header: 'Index', dataKey: 'index' }, ...exportColumns],
        body: reportsData.map((row: any, index: number) => ({
          index: index + 1,
          ...row,
        })),
        theme: 'grid',
        headStyles: {
          fillColor: [200, 200, 200],
          fontSize: 8,
          textColor: [0, 0, 0],
        },
        styles: {
          fontSize: 8,
          cellPadding: 2,
        },
        margin: { top: marginTop },
        didDrawPage: (data) => {
          doc.addImage(logo, 'PNG', logoX, logoY, logoWidth, logoHeight);
          const margin = data.settings.margin;
          const footerText = `Page ${pageNumber} | Downloaded from 1 on ${new Date().toLocaleString()}`;
          doc.setFontSize(8);
          doc.text(
            footerText,
            doc.internal.pageSize.width - margin.right,
            doc.internal.pageSize.height - 10,
            { align: 'right' },
          );
          pageNumber++;
        },
      });

      doc.save(`${reportName}.pdf`);
    }
    this.messageService.add({
      key: 'downloadToast',
      severity: 'success',
      summary: 'Success',
      detail: `Data exported successfully as ${reportType}`,
    });
    //   } catch (error) {
    //     this.messageService.add({
    //       key: 'downloadToast',
    //       severity: 'error',
    //       summary: 'Export Failed',
    //       detail: 'An error occurred while exporting the data.',
    //     });
    //   } finally {
    //     reportsData = [];
    //     this.showLoader = false;
    //   }
  }

  commonHttpMethod(
    requestType: string,
    apiEndpoint: string,
    isAssetApi = true,
    queryParams = {},
    requestBody = {},
    pathParam: string = '',
    customHeaders: HttpHeaders = new HttpHeaders(),
  ): Observable<any> {
    let endpoint = isAssetApi
      ? this.assetURL + apiEndpoints[apiEndpoint as keyof typeof apiEndpoints]
      : this.rbvmURL + apiEndpoints[apiEndpoint as keyof typeof apiEndpoints];
    if (pathParam) {
      endpoint += `/${pathParam}`;
    }
    if (queryParams && Object.keys(queryParams).length) {
      let index = 0;
      for (let key in queryParams) {
        if (queryParams.hasOwnProperty(key)) {
          if (!index) {
            endpoint += `?${key}=${
              queryParams[key as keyof typeof queryParams]
            }`;
          } else {
            endpoint += `&${key}=${
              queryParams[key as keyof typeof queryParams]
            }`;
          }
          index++;
        }
      }
    }
    switch (requestType) {
      case 'GET':
        return this.http.get(endpoint, { headers: customHeaders });
      case 'POST':
        return this.http.post(endpoint, requestBody, {
          headers: customHeaders,
        });
      case 'PUT':
        return this.http.put(endpoint, requestBody, { headers: customHeaders });
      case 'DELETE':
        return this.http.delete(endpoint, {
          headers: customHeaders,
          body: requestBody,
        });
      default:
        return this.http.get(endpoint, { headers: customHeaders });
    }
  }

  commonApiMethod(
    urlEndpoint: string,
    requestType: string,
    apiEndpoint: string,
    queryParams = {},
    requestBody = {},
    pathParam: string | { [key: string]: string } = '',
    customHeaders: HttpHeaders = new HttpHeaders(),
    responseType: 'json' | 'blob' = 'json',
  ): Observable<any> {
    // Get base URL from EnvService instead of environment.ts
    let baseUrl =
      this.envService.get(urlEndpoint) || this.envService.get('rbvmUrl');

    if (!baseUrl) {
      // TODO: Add error message
      console.error(`Base URL not found for key: ${urlEndpoint}`);
      throw new Error(`Base URL not found for key: ${urlEndpoint}`);
    }

    // Combine base URL with API endpoint path
    let endpoint =
      baseUrl + apiEndpoints[apiEndpoint as keyof typeof apiEndpoints];

    if (typeof pathParam === 'object' && pathParam !== null) {
      Object.keys(pathParam).forEach((key) => {
        endpoint = endpoint.replace(`:${key}`, pathParam[key]);
      });
    } else if (typeof pathParam !== 'object' && pathParam) {
      endpoint += `/${pathParam}`;
    }

    if (queryParams && Object.keys(queryParams).length) {
      let index = 0;
      for (let key in queryParams) {
        if (queryParams.hasOwnProperty(key)) {
          if (!index) {
            endpoint += `?${key}=${
              queryParams[key as keyof typeof queryParams]
            }`;
          } else {
            endpoint += `&${key}=${
              queryParams[key as keyof typeof queryParams]
            }`;
          }
          index++;
        }
      }
    }

    const options: any = { headers: customHeaders };
    options.responseType =
      responseType === 'blob' ? ('blob' as 'json') : 'json';

    switch (requestType) {
      case 'GET':
        return this.http.get(endpoint, options);
      case 'POST':
        return this.http.post(endpoint, requestBody, options);
      case 'PUT':
        return this.http.put(endpoint, requestBody, options);
      case 'PATCH':
        return this.http.patch(endpoint, requestBody, options);
      case 'DELETE':
        return this.http.delete(endpoint, { ...options, body: requestBody });
      default:
        return this.http.get(endpoint, options);
    }
  }

  commonLiveApiMethod(
    urlEndpoint: string,
    requestType: string,
    apiEndpoint: string,
    queryParams: any = {},
    requestBody: any = {},
    pathParams: Record<string, string> | string = {},
    customHeaders: { [key: string]: string } = {
      'Content-Type': 'application/json',
    },
  ): Observable<any> {
    return new Observable((observer) => {
      let baseUrl =
        this.envService.get(urlEndpoint) || this.envService.get('rbvmUrl');

      if (!baseUrl) {
        observer.error(new Error(`Base URL not found for key: ${urlEndpoint}`));
        return;
      }

      let endpoint =
        baseUrl + apiEndpoints[apiEndpoint as keyof typeof apiEndpoints];
      if (
        pathParams &&
        typeof pathParams === 'object' &&
        Object.keys(pathParams).length
      ) {
        Object.entries(pathParams).forEach(([key, value]) => {
          endpoint = endpoint.replace(`:${key}`, value);
        });
      } else if (typeof pathParams === 'string' && pathParams) {
        endpoint += `/${pathParams}`;
      }

      if (queryParams && Object.keys(queryParams).length) {
        const params = new URLSearchParams(queryParams).toString();
        endpoint += `?${params}`;
      }

      const isFormData = requestBody instanceof FormData;
      const headers = { ...customHeaders };
      if (isFormData) delete headers['Content-Type'];

      const fetchOptions: RequestInit =
        requestType === 'GET'
          ? { method: 'GET', headers }
          : {
              method: requestType,
              headers,
              body: isFormData ? requestBody : JSON.stringify(requestBody),
            };
      fetch(endpoint, fetchOptions)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
          }

          const reader = response.body!.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          const readChunk = async () => {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });

              const lines = buffer.split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;

                if (trimmed.startsWith('data:')) {
                  const content = trimmed.slice(5).trim();
                  if (!content) continue;

                  try {
                    const data = JSON.parse(content);
                    this.zone.run(() => observer.next(data));
                  } catch {
                    this.zone.run(() => observer.next(content));
                  }
                }
              }
            }

            this.zone.run(() => observer.complete());
          };

          readChunk().catch((err) => {
            this.zone.run(() => observer.error(err));
          });
        })
        .catch((err) => {
          this.zone.run(() => observer.error(err));
        });
    });
  }

  isEmpty(object = {}) {
    for (let i in object) {
      return true;
    }
    return false;
  }

  getUserID() {
    return this.getItem('id');
  }

  downloadPDF(
    downloadPage: string,
    header: string = 'DASHBOARD REPORT',
    path?: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const data = document.getElementById(downloadPage);

      if (!data) {
        reject('Element not found');
        return;
      }
      const eyLogoPath = 'assets/images/EY-logo-black.png';
      this.convertImageToBase64(eyLogoPath)
        .then((eyLogoBase64) => {
          setTimeout(() => {
            html2canvas(data, {
              scrollX: 0,
              scrollY: -window.scrollY,
              useCORS: true,
              backgroundColor: '#13131b',
            }).then((canvas) => {
              const imgData = canvas.toDataURL('image/png');
              const pdf = new jsPDF('p', 'mm', 'a4');

              const imgWidth = 210;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              let heightLeft = imgHeight;

              // Add first page
              pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
              heightLeft -= 290;

              // Add additional pages if needed
              while (heightLeft >= 0) {
                pdf.addPage();
                pdf.addImage(
                  imgData,
                  'PNG',
                  0,
                  heightLeft,
                  imgWidth,
                  imgHeight,
                );
                heightLeft -= 290;
              }

              // Save PDF and resolve the Promise
              pdf.save(`${header}.pdf`);
              resolve();
            });
          }, 500); // Ensuring full widget rendering
        })
        .catch((error) => reject(error));
    });
  }

  convertImageToBase64(imagePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = imagePath;
      img.crossOrigin = 'Anonymous'; // Enable CORS for local assets

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };

      img.onerror = (error) => reject(error);
    });
  }

  downloadImage(downloadPage: string): void {
    const data = document.getElementById(downloadPage);
    if (!data) {
      console.error('Element not found!');
      return;
    }

    html2canvas(data, {
      scrollX: 0,
      scrollY: -window.scrollY,
      useCORS: true,
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');

      const link = document.createElement('a');
      link.href = imgData;
      link.download = 'Asset-details.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  scrollbyElement(targetDiv: string): void {
    const element = document.getElementById(targetDiv);
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  toggleSidebar(show: boolean): void {
    this.showSidebarSubject.next(show);
  }

  continueSession(show: boolean): void {
    this.showSessionExpired.next(show);
  }

  getOpenBasHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.openBasToken}`,
    });
  }

  handleExportError(messageKey: string = 'exportToast'): {
    isExporting: boolean;
    exportFinished: boolean;
  } {
    this.messageService.clear(messageKey);
    this.messageService.add({
      key: messageKey,
      severity: 'error',
      summary: 'Export Failed',
      detail: 'Failed to load data for export.',
      life: 3000,
    });
    return {
      isExporting: false,
      exportFinished: true,
    };
  }
}
