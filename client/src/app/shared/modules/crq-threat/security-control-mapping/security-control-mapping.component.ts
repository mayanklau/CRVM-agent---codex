import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonService } from '../../../../services/common.service';
import { LoaderService } from '../../../../services/loader.service';
import { DialogService } from 'primeng/dynamicdialog';
import { AddControlThreatComponent } from './add-control-threat/add-control-threat.component';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

interface ThreatData {
  [threatId: string]: string;
}
interface TableData {
  [controlId: string]: Threat;
}

interface Threat {
  ThreatId: number;
  ThreatName: string;
  Value: string;
  Score: number;
}

interface Control {
  ControlId: number;
  ControlName: string;
  ThreatData: Threat[];
}
@Component({
  selector: 'app-security-control-mapping',
  templateUrl: './security-control-mapping.component.html',
  styleUrl: './security-control-mapping.component.scss'
})

export class SecurityControlMappingComponent implements OnInit {
  @ViewChild('threatControl', { static: false }) threatControl!: ElementRef;
  zoneId: number = 1;
  scannerId: number = 1;
  selectedControls: any [] = [];
  selectedThreats: any [] = [];
  // Controls and Threats Data
  allControls: any [] = [];
  allThreats: any [] = [];
  tableData: any [] =[] 
  controls: any [] = [];
  threats: any [] = [];
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  previousScanRefNumber: any;
  displayRemoveModal:any = false;
  removeSelectedControls: any [] = [];
  removeSelectedThreats: any [] = [];
  selectedRow:any;
  selectedCol: any;
  pvalue:any;
  ivalue:any;
  visible: boolean = false;
  poptions = [
    { name: 'Critical',value: 'Critical'},
    { name: 'High', value: 'High' },
    { name: 'Medium', value: 'Medium' },
    { name: 'Low', value: 'Low' }
];
  ioptions = [
  { name: 'Critical',value: 'Critical'},
  { name: 'High', value: 'High' },
  { name: 'Medium', value: 'Medium' },
  { name: 'Low', value: 'Low' },
];

  protectionOptions= [
    { name: '1', value: '1'},
    { name: '2', value: '2' },
    { name: '3', value: '3' },
    { name: '4', value: '4' },
    { name: '5', value: '5' },
  ]
 
  selectedpo:any=null;
  selectedio:any = null;
  selectedProtection:any= null;
  restore:any = false;
  clearAll: any = false;
  private _subscriptions: Subscription[] = [];

  constructor(
      private commonService: CommonService,
      private loaderService: LoaderService,
      public dialogService: DialogService,
      private messageService: MessageService,
  ){}

  ngOnInit() {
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
        this.getSecurityParams();
      }
    });
    this._subscriptions.push(zoneScannerSub);
  }

  getSecurityParams(){
    this.loaderService.show();
    this.commonService.commonHttpMethod('GET', 'theatControl', false, {zoneId: this.zoneId,scannerId: this.scannerId,}).subscribe((res: any) => {
        this.loaderService.hide();
        this.allThreats = res['result'][0]['threats'];
        this.allControls = res['result'][1]['controls'];
      },
      (err: any) => {
        // error block 
        this.loaderService.hide();
      },
      ()=>{
        // complete block 
        this.selectedThreats = []
        this.selectedControls = [] 
        this.restore = true;
        this.getAllData()
      }
    );
  }

  getAllData(){
    const controlIds = this.selectedControls.map(item => item.Id);
    const threatIds = this.selectedThreats.map(item => item.Id);
    this.loaderService.show();
    this.commonService.commonHttpMethod('POST', 'getHeatMap', false, { zoneId: this.zoneId, scannerId: this.scannerId},{
      userId: this.commonService.getUserID(),
      controlId:controlIds,
      threatId: threatIds,
      restore:this.restore,
    }).subscribe((res: any) => {
      this.loaderService.hide();
      this.tableData = res['result'];
      },
      (err: any) => {
        // error block 
        this.loaderService.hide();
      },
      ()=>{
        // complete block
        if(this.restore){
          const controlArray = this.tableData.map(item => ({
            Id: item.ControlId,
            ControlName: item.ControlName
          }));
          this.selectedControls = controlArray
          this.controls = this.selectedControls
  
          // Create a Set to store unique Threats
          const threatSet = new Map<number, string>();
          // Iterate through inputData to extract unique Threats
          this.tableData.forEach((control: Control) => {
            control.ThreatData.forEach((threat: Threat) => {
              if (!threatSet.has(threat.ThreatId)) {
                threatSet.set(threat.ThreatId, threat.ThreatName);
              }
            });
          });
          // Convert the Set into an array of objects
          const uniqueThreats = Array.from(threatSet.entries()).map(([Id, ThreatName]) => ({
            Id,
            ThreatName
          }));
          this.selectedThreats = uniqueThreats
          this.threats = this.selectedThreats
          this.restore = false;
        } else {
          this.controls = this.selectedControls;
          this.threats = this.selectedThreats;
        }
      }
    );
  }

  updateHeatMap(controlId: any,threatId: any,probability: any,impact: any, protectionLevel:any){
    this.loaderService.show();
    const payload = {
      userId: this.commonService.getUserID(),
      controlId:JSON.stringify(controlId),
      threatId:JSON.stringify(threatId),
      probability:probability,
      impact:impact,
      threatProtectionLevel:protectionLevel
    }
    this.commonService.commonHttpMethod('POST', 'heatMap', true, {zoneId: this.zoneId, scannerId: this.scannerId}, payload).subscribe((res: any) => {
        this.loaderService.hide();
      },
      (err: any) => {
        // error block 
        this.loaderService.hide();
      },
      ()=>{
        // complete block 
        this.getAllData();
      }
    );
  }

    onThreatChange(event: any){
      // Sort selectedThreats based on their order in threats array
      this.selectedThreats.sort((a, b) => {
        const indexA = this.allThreats.findIndex(threat => threat.Id === a.Id);
        const indexB = this.allThreats.findIndex(threat => threat.Id === b.Id);
        return indexA - indexB;
      });
      this.getAllData();
    }

    onThreatsClear() {
      this.selectedThreats = [];
      this.threats = [];
      this.getAllData();
    }

    onControlChange(event: any){
      // Sort selectedControls based on their order in controls array
      this.selectedControls.sort((a, b) => {
        const indexA = this.allControls.findIndex(control => control.Id === a.Id);
        const indexB = this.allControls.findIndex(control => control.Id === b.Id);
        return indexA - indexB;
      });
      this.getAllData();
    }

    onControlsClear() {
      this.selectedControls = [];
      this.controls = [];
      this.getAllData();
    }

    // Handle Cell Click
    onCellClick(controlId: string, threatId: string) {
      const threat = this.allThreats.find(threat => threat.Id === threatId);
      const control = this.allControls.find(control => control.Id === controlId);
      // const value = this.tableData[controlId]?.[threatId] || '';
      this.selectedRow = control;
      this.selectedCol = threat;
      this.visible = true;
    }

   
    saveCellUpdate(): void {
      const probability = this.selectedpo ? this.selectedpo.value : '';
      const impact = this.selectedio ? this.selectedio.value : '';
      const protection = this.selectedProtection ? this.selectedProtection.value : '';
   
      this.selectedpo = null;
      this.selectedio = null;
      this.selectedProtection = null;
      this.visible = false;
      this.updateHeatMap(this.selectedRow.Id,this.selectedCol.Id,probability,impact,protection);
    }

    getMappedData(controlId: number, threatId: number): any {
     // Find the control object with the specified ControlId
    const control = this.tableData.find((control: any) => control.ControlId === controlId);
    if (control) {
      // Find the threat object with the specified ThreatId in ThreatData
      const threat = control.ThreatData.find((threat: any) => threat.ThreatId === threatId);
      if (threat) {
        if(threat.Value === "null, null"){
          return ``;
        }
        return threat.Value; // Return the matching ThreatData object
      } else {
        return ``;
      }
    } else {
      return ``;
    }
  }

  getProtectionLevel(controlId: number, threatId: number): any {
     // Find the control object with the specified ControlId
    const control = this.tableData.find((control: any) => control.ControlId === controlId);
    if (control) {
      // Find the threat object with the specified ThreatId in ThreatData
      const threat = control.ThreatData.find((threat: any) => threat.ThreatId === threatId);
      if (threat) {
        if(threat.ThreatProtectionLevel === "null, null"){
          return ``;
        }
        return threat.ThreatProtectionLevel;
      } else {
        return ``;
      }
    } else {
      return ``;
    }
  }

  isCellEnabled(controlId: number, threatId: number){
      // Find the control object with the specified ControlId
    const control = this.tableData.find((control: any) => control.ControlId === controlId);
    if (control) {
      // Find the threat object with the specified ThreatId in ThreatData
      const threat = control.ThreatData.find((threat: any) => threat.ThreatId === threatId);
      if (threat) {
        if(threat.Enabled == 1){
          return false
        }else{
          return true
        }
      } else {
        return true;
      }
    } else {
      return true;
    }
  }

  downloadpage() {
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true, 
    });
  
    this.commonService.downloadPDF("control-mapping")
      .then(() => {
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
        this.messageService.clear('downloadToast'); // Remove loading toast
        this.messageService.add({
          key: 'downloadToast',
          severity: 'error',
          summary: 'Download Failed',
          detail: 'An error occurred while downloading the PDF.',
          life: 3000,
        });

      });
  }

  addControlThreat() {
    this.dialogService.open(AddControlThreatComponent, {
      header: 'Add Control/Threat',
      width: '30vw',
      height: '38vh',
      closable: true,
    })
    .onClose.subscribe((result) => {
        this.getSecurityParams()
    });
  }

  removeControlThreat(){
    this.displayRemoveModal = true;
  }


  removeThreatsClear() {
    this.removeSelectedThreats = [];
  }

  removeControlsClear() {
    this.removeSelectedControls = [];
  }

  removeSelected(){
    this.displayRemoveModal = false;
    this.loaderService.show();
    const threatIds = this.removeSelectedThreats.map(threat => threat.Id);
    const controlIds = this.removeSelectedControls.map(control => control.Id);
    this.commonService.commonHttpMethod('POST', 'removeParameter', false, {zoneId: this.zoneId,scannerId: this.scannerId,},{controlId: controlIds,threatId : threatIds,}).subscribe((res: any) => {
        this.loaderService.hide();
      },
      (err: any) => {
        // error block 
        this.loaderService.hide();
      },
      ()=>{
        // complete block 
        this.removeSelectedThreats = [];
        this.removeSelectedControls = [];
        this.getSecurityParams();
      }
    );
  }

  onCancelSelected(){
    this.removeSelectedThreats = [];
    this.removeSelectedControls = [];
  }

  onClearAll() {
    this.clearAll = true;
  }

  clearSlected(){
    this.visible = false;
    this.selectedpo = null;
    this.selectedio = null;
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl','PUT', 'clearSelection',{zoneId: this.zoneId, scannerId: this.scannerId ,controlId:JSON.stringify(this.selectedRow.Id),
      threatId:JSON.stringify(this.selectedCol.Id),
      mode:'single',}).subscribe((res: any) => {
        this.loaderService.hide();
      },
      (err: any) => {
        // error block 
        this.loaderService.hide();
      },
      ()=>{
        // complete block 
        this.getAllData();
      }
    );
  }

  clearSlectedAll(){
    this.clearAll = false;
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl','PUT', 'clearSelection',{zoneId: this.zoneId, scannerId: this.scannerId, mode:'all',}).subscribe((res: any) => {
        this.loaderService.hide();
      },
      (err: any) => {
        // error block 
        this.loaderService.hide();
      },
      ()=>{
        // complete block 
        this.getAllData();
      }
    );
  }

}
