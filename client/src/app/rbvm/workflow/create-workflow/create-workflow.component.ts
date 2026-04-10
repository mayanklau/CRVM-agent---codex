import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Params } from '@angular/router';
import { Router } from '@angular/router';
import { CommonService } from '../../../services/common.service';
import { LoaderService } from '../../../services/loader.service';
import { ToastService } from '../../../services/toast.service';
import { MessageService } from 'primeng/api';
import { Location } from '@angular/common';

@Component({
  selector: 'app-create-workflow',
  templateUrl: './create-workflow.component.html',
  styleUrl: './create-workflow.component.scss',
})
export class CreateWorkflowComponent implements OnInit {
  requestdata: any;
  submitted = false;
  RequestsForm!: FormGroup;
  displayForm: Boolean = true;
  // assetd:any;
  sited: any;
  groupd: any;
  techniciand: any;

  RequestType = [
    { name: 'Incident', code: 'Incident' },
    { name: 'Major Incident', code: 'Major Incident' },
    { name: 'Request For Information', code: 'Request For Information' },
    { name: 'Service Request', code: 'Service Request' },
  ];

  statusd = [
    { name: 'Canceled', code: 'Canceled' },
    { name: 'Closed', code: 'Closed' },
    { name: 'In Progress', code: 'In Progress' },
    { name: 'On Hold', code: 'On Hold' },
    { name: 'Open', code: 'Open' },
    { name: 'Pending Verification', code: 'Pending Verification' },
    { name: 'Resolved', code: 'Resolved' },
    { name: 'Staging', code: 'Staging' },
  ];

  moded = [
    { name: 'E-Mail', code: 'E-Mail' },
    { name: 'Live Chat', code: 'Live Chat' },
    { name: 'Mobile Application', code: 'Mobile Application' },
    { name: 'Phone Call', code: 'Phone Call' },
    { name: 'Web Form', code: 'Web Form' },
  ];

  urgencyd = [
    { name: 'High', code: 'High' },
    { name: 'Low', code: 'Low' },
    { name: 'Medium', code: 'Medium' },
    { name: 'Normal', code: 'Normal' },
    { name: 'Urgent', code: 'Urgent' },
  ];

  leveld = [
    { name: 'Tier 1', code: 'Tier 1' },
    { name: 'Tier 2', code: 'Tier 2' },
    { name: 'Tier 3', code: 'Tier 3' },
    { name: 'Tier 4', code: 'Tier 4' },
  ];

  categoryd = [
    { name: 'Desktop Hardware', code: 'Desktop Hardware' },
    { name: 'Firewall', code: 'Firewall' },
    { name: 'General', code: 'General' },
    { name: 'Hardware', code: 'Hardware' },
    { name: 'Internet', code: 'Internet' },
    { name: 'Network', code: 'Network' },
    { name: 'Operating System', code: 'Operating System' },
    { name: 'Printers', code: 'Printers' },
    { name: 'Routers', code: 'Routers' },
    { name: 'Services', code: 'Services' },
    { name: 'Software', code: 'Software' },
    { name: 'Switches', code: 'Switches' },
    { name: 'Telephone', code: 'Telephone' },
    { name: 'User Administration', code: 'User Administration' },
  ];

  priorityd = [
    { name: 'Critical', code: 'Critical' },
    { name: 'High', code: 'High' },
    { name: 'Low', code: 'Low' },
    { name: 'Medium', code: 'Medium' },
    { name: 'Normal', code: 'Normal' },
  ];

  impactd = [
    { name: 'Affects Business', code: 'Affects Business' },
    { name: 'Affects Department', code: 'Affects Department' },
    { name: 'Affects Group', code: 'Affects Group' },
    { name: 'Affects User', code: 'Affects User' },
    { name: 'High', code: 'High' },
    { name: 'Medium', code: 'Medium' },
    { name: 'Low', code: 'Low' },
  ];

  assetd = [
    { name: '192.168.2.10', code: '192.168.2.10' },
    { name: '192.168.2.11', code: '192.168.2.11' },
    { name: '192.168.2.12', code: '192.168.2.12' },
    { name: '192.168.2.13', code: '192.168.2.13' },
    { name: '192.168.2.14', code: '192.168.2.14' },
    { name: '192.168.2.15', code: '192.168.2.15' },
    { name: '192.168.2.16', code: '192.168.2.16' },
    { name: '192.168.2.17', code: '192.168.2.17' },
    { name: '192.168.2.18', code: '192.168.2.18' },
    { name: '192.168.2.19', code: '192.168.2.19' },
    { name: '192.168.2.2', code: '192.168.2.2' },
    { name: '192.168.2.21', code: '192.168.2.21' },
    { name: '192.168.2.4', code: '192.168.2.4' },
    { name: '192.168.2.5', code: '192.168.2.5' },
    { name: '192.168.2.6', code: '192.168.2.6' },
    { name: '192.168.2.8', code: '192.168.2.8' },
    { name: '192.168.2.9', code: '192.168.2.9' },
  ];

  constructor(
    private fb: FormBuilder,
    private loaderService: LoaderService,
    private commonService: CommonService,
    private datePipe: DatePipe,
    private toastService: ToastService,
    private router: Router,
    private messageService: MessageService,
    private route: ActivatedRoute,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.getSiteData();
    this.createForm();
    this.route.queryParams.subscribe((params) => {
      if (params) {
        this.RequestsForm.patchValue({
          subject: params['subject'] || '',
        });
      }
    });
  }

  requesterEmail = [
    {
      requesterEmailId: 'shubham2000bhardwaj@gmail.com',  
      email_id: 'shubham2000bhardwaj@gmail.com'           
    }
  ];

  createForm() {
    this.loaderService.show();
    console.log(this.requestdata);
    this.RequestsForm = this.fb.group({
      request_type: ['Incident'],
      subject: ['', [Validators.required]],
      description: [''],
      status: ['Open'],
      mode: ['E-Mail'],
      level: ['Tier 1'],
      impact: ['Affects Business'],
      impact_details: [''],
      urgency: ['Low'],
      priority: ['Low'],
      requester: [this.requesterEmail[0].email_id, Validators.required], 
      site: ['', Validators.required],
      group: ['', Validators.required],
      technician: ['', Validators.required],
      email_ids_to_notify: [''],
      category: ['Desktop Hardware'],
      resolution: [''],
    });
  }

  getSiteData() {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'siteData').subscribe((res: any) => {
      this.sited = res?.result;
      this.loaderService.hide();
    });
  }

  getgroupData(siteID: any) {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'groupData', {}, {}, siteID).subscribe((res: any) => {
      this.groupd = res?.result;
      this.loaderService.hide();
    });
  }

  gettechnicianData(technicianID: any) {
    this.loaderService.show();
    this.commonService.commonApiMethod('assetUrl', 'GET', 'technicianData', {}, {}, technicianID).subscribe((res: any) => {
      this.techniciand = res?.result;
      this.loaderService.hide();
    });
  }

  onSiteChange(event: any) {
    this.getgroupData(event.id);
  }
  onGroupChange(technicianID: any) {
    this.gettechnicianData(technicianID.id);
  }

  onSubmit() {
    this.submitted= true;
    if(this.RequestsForm.invalid){
      return 
    }
    this.loaderService.show();
    if(this.RequestsForm.value.site.siteName === 'CRVM Site'){
      this.RequestsForm.value.site.siteName = 'CRVM  Site'
    }
    if (this.RequestsForm.valid) {
      const requests = {
        request: {
          request_type: {
            name: this.RequestsForm.value.request_type,
          },
          subject: this.RequestsForm.value.subject,
          description: this.RequestsForm.value.description,
          status: {
            name: this.RequestsForm.value.status,
          },
          mode: {
            name: this.RequestsForm.value.mode,
          },
          level: {
            name: this.RequestsForm.value.level,
          },
          impact: {
            name: this.RequestsForm.value.impact,
          },
          impact_details: this.RequestsForm.value.impact_details,
          urgency: {
            name: this.RequestsForm.value.urgency,
          },
          priority: {
            name: this.RequestsForm.value.priority,
          },
          requester: {
            email_id: this.RequestsForm.value.requester,
          },
          site: {
            name: this.RequestsForm.value.site.siteName,
          },
          group: {
            name: this.RequestsForm.value.group.name,
          },
          technician: {
            email_id: this.RequestsForm.value.technician,
          },
          email_ids_to_notify: [this.RequestsForm.value.email_ids_to_notify],
          category: {
            name: this.RequestsForm.value.category,
          },
          resolution: {
            content: this.RequestsForm.value.resolution,
          },
        },
      };
      const convertedRequestsArray = [ 
        {
          request: {
            request_type: { name: this.RequestsForm.value.request_type },
            subject: this.RequestsForm.value.subject,
            description: this.RequestsForm.value.description,
            status: { name: this.RequestsForm.value.status },
            mode: { name: this.RequestsForm.value.mode },
            level: { name: this.RequestsForm.value.level },
            impact: { name: this.RequestsForm.value.impact },
            impact_details: this.RequestsForm.value.impact_details,
            urgency: { name: this.RequestsForm.value.urgency },
            priority: { name: this.RequestsForm.value.priority },
            requester: { email_id: this.RequestsForm.value.requester },
            site: { name: this.RequestsForm.value.site.siteName },
            group: { name: this.RequestsForm.value.group.name },
            technician: { email_id: this.RequestsForm.value.technician },
            email_ids_to_notify: [this.RequestsForm.value.email_ids_to_notify],
            category: { name: this.RequestsForm.value.category },
            resolution: { content: this.RequestsForm.value.resolution },
          },
        }
      ];     
      this.commonService.commonApiMethod('assetUrl', 'POST', 'sendRequest', {}, requests).subscribe(
        (response: any) => {
          this.loaderService.hide();
          if (
            response.success
          ) {
            this.messageService.add({
              severity: 'success',
              summary: 'Ticket Created',
              detail: 'The ticket was created successfully',
            });
          } else {
            this.messageService.add({
              severity: 'warning',
              summary: 'Some Error Occured',
              detail: '',
            });
          }
          this.router.navigate(['/cytwin/workflow-external']);
        },
        (error) => {
          console.error('Error creating ticket:', error);
        }
      );
    } else {
      console.error('Form is invalid.');
    }
  }
  
  cancel() {
    this.location.back();
  }
}
