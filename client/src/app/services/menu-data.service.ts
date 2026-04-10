import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
// import { CustomMenuItem } from '../models/menu-item.model';

@Injectable({
  providedIn: 'root',
})
/**
 * menu data service
 */
export class MenuDataService {
  public toggleMenuBar: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  getMenuList(): any {
    return [
      {
        Label: 'Dashboard',
        Icon: 'fa-home',
        RouterLink: '/dashboard',
        Childs: null,
        IsChildVisible: false,
      },
      {
        Label: 'Identity',
        Icon: 'fa-search',
        RouterLink: null,
        Childs: [
          {
            Label: 'Asset Management',
            RouterLink: null,
            Childs: [
              {
                Label: 'Inventory Management',
                RouterLink: null,
                Childs: [
                  {
                    Label: 'Software',
                    RouterLink: null,
                    Childs: [
                      {
                        Label: 'Add Software',
                        RouterLink: '/inventory/software/create',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'View Software',
                        RouterLink: '/inventory/software',
                        Childs: null,
                        IsChildVisible: false,
                      },
                    ],
                    IsChildVisible: false,
                  },
                  {
                    Label: 'Hardware',
                    RouterLink: '/inventory/hardware',
                    Childs: [
                      {
                        Label: 'Add Hardware',
                        RouterLink: '/inventory/hardware/create',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'Maintenance Log',
                        RouterLink: '/inventory/hardware/maintenance-logs',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'Incident Log',
                        RouterLink: '/inventory/hardware/incident-logs',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'Audit trail',
                        RouterLink: '/inventory/hardware/audit-trail',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'Recovery plan',
                        RouterLink: '/inventory/hardware/recovery-plan',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'View Hardware',
                        RouterLink: '/inventory/hardware',
                        Childs: null,
                        IsChildVisible: false,
                      },
                    ],
                    IsChildVisible: false,
                  },
                  {
                    Label: 'Cloud',
                    RouterLink: 'inventory/cloud',
                    Childs: [
                      {
                        Label: 'Add Cloud',
                        RouterLink: '/inventory/cloud/create',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'Maintenance Log',
                        RouterLink: '/inventory/cloud/maintenance-logs',
                        Childs: null,
                        IsChildVisible: false,
                      },
                      {
                        Label: 'View Cloud',
                        RouterLink: '/inventory/cloud',
                        Childs: null,
                        IsChildVisible: false,
                      },
                    ],
                    IsChildVisible: false,
                  },
                ],
                IsChildVisible: false,
              },
            ],
            IsChildVisible: false,
          },

          {
            Label: 'Resource',
            RouterLink: null,
            IsChildVisible: false,
            Childs: [
              {
                Label: 'Software',
                RouterLink: 'resouces/software',
                Childs: null,
                IsChildVisible: false,
              },
              {
                Label: 'API',
                RouterLink: 'resouces/api',
                Childs: null,
                IsChildVisible: false,
              },
              {
                Label: 'Data',
                RouterLink: 'resouces/data',
                Childs: null,
                IsChildVisible: false,
              },
              {
                Label: 'Database',
                RouterLink: 'resouces/database',
                Childs: null,
                IsChildVisible: false,
              },
            ],
          },
        ],
        IsChildVisible: false,
      },
      {
        Label: 'Protect',
        Icon: 'fa-lock',
        RouterLink: '/protect',
        Childs: null,
        IsChildVisible: false,
      },
      {
        Label: 'Detect',
        Icon: 'fa-sitemap',
        RouterLink: '/detect',
        Childs: null,
        IsChildVisible: false,
      },
      {
        Label: 'Respond',
        Icon: 'fa-envelope',
        RouterLink: '/respond',
        Childs: null,
        IsChildVisible: false,
      },
      {
        Label: 'Recover',
        Icon: 'fa-exclamation-triangle',
        RouterLink: '/recover',
        Childs: null,
        IsChildVisible: false,
      },
    ];
  }
}
