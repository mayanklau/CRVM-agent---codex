import { Component } from '@angular/core';
import { MessageService } from 'primeng/api';
import { CommonService } from '../../services/common.service';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-configuration-management',
  templateUrl: './configuration-management.component.html',
  styleUrls: ['./configuration-management.component.scss']
})
export class ConfigurationManagementComponent {
  nodesData: any;
  pendingNodes: any;
  groups: any;
  directives: any;
  techniques: any;
  rulesCategory: any;
  rules: any;
  // activeView: string = 'nodes';
  showDashboard:boolean= true;
  activeView:any;

  constructor(
    private messageService: MessageService,
    private commonService: CommonService,
    private loaderService: LoaderService
  ) {

  }

  ngOnInit() {
    this.getDirectiveData();
    this.getGroupData();
    this.getNodesData();
    this.getPendingNodesData();
    this.getTechniquesData();
    this.getGlobalCompliance();
    this.getRulesData();
  }

  setActiveView(view: string) {
    this.activeView = view;
    this.showDashboard = false;
  }

  showDashBoard(){
    this.activeView = '';
    this.showDashboard = true;
  }

  getNodesData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmNodes', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.nodesData = res.payload;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Nodes data',
          });
        },
      });
  }

  getPendingNodesData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmPendingNodes', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.pendingNodes = res.payload;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Pending Nodes data',
          });
        },
      });
  }

  getGroupData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmGroups', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.groups = res.payload;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Groups data',
          });
        },
      });
  }

  getTechniquesData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmTechniques', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.techniques = res.payload;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Techniques data',
          });
        },
      });
  }

  getGlobalCompliance() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmGlobalCompliance', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.rulesCategory = res.payload;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Rule Categories data',
          });
        },
      });
  }

  getDirectiveData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmDirective', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.directives = res;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Directives data',
          });
        },
      });
  }

  getRulesData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('rbvmUrl', 'GET', 'cmRules', {})
      .subscribe({
        next: (res: any) => {
          this.loaderService.hide();
          this.rules = res.payload;
        },
        error: (error) => {
          this.loaderService.hide();
          this.messageService.add({
            severity: 'error',
            summary: 'Failed to fetch data',
            detail: 'Unable to fetch Rules data',
          });
        },
      });
  }
}