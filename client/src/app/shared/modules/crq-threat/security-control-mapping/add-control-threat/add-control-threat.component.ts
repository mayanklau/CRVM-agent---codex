import { Component } from '@angular/core';
import { LoaderService } from '../../../../../services/loader.service';
import { CommonService } from '../../../../../services/common.service';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-add-control-threat',
  templateUrl: './add-control-threat.component.html',
  styleUrl: './add-control-threat.component.scss'
})
export class AddControlThreatComponent {

  addControlOrThreat: string = 'Control';
  addedValue: string = '';
  stateOptions: any[] = [{ label: 'Control', value: 'control' },{ label: 'Threat', value: 'threat' }];
  value: string ='';
  zoneId: number = 1;
  scannerId: number = 1;

   constructor(
        private commonService: CommonService,
        private loaderService: LoaderService,
        private dialogRef: DynamicDialogRef,
    ){}
  
    ngOnInit() {
      this.value = this.stateOptions[0].value
    }

    addParameter(){
      this.loaderService.show();
      const payload = {
        zoneId: JSON.stringify(this.zoneId),
        scannerId:JSON.stringify(this.scannerId),
        type:this.value,
        value:[
          {name:this.addedValue}
        ],
      }
      this.commonService.commonHttpMethod('POST', 'addParameter', true, {zoneId: this.zoneId,scannerId: this.scannerId,}, payload).subscribe((res: any) => {
          this.loaderService.hide();
        },
        (err: any) => {
          // error block 
          this.dialogRef.close();
          this.loaderService.hide();
        },
        ()=>{
          // complete block 
          this.dialogRef.close();
        }
      );
    }

}
