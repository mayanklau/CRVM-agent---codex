import { Component, OnInit } from '@angular/core';
import { LoaderService } from './services/loader.service';
import { CommonService } from './services/common.service';
import { NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'audit-management';
  showLoader: boolean = false;
  constructor(
    private loaderService: LoaderService,
    private commonService: CommonService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.commonService.cancelPendingRequests();
      }
    });

    this.loaderService.status.subscribe((val: boolean) => {
      this.showLoader = val;
    });

    window.onbeforeunload = function (e) {
      window.localStorage['unloadTime'] = JSON.stringify(new Date());
    };

    window.onload = function () {
      let loadTime = new Date();
      let unloadTime = new Date(JSON.parse(window.localStorage['unloadTime']));
      let refreshTime = loadTime.getTime() - unloadTime.getTime();

      if (refreshTime > 35000) {
        //3000 milliseconds
        window.localStorage.clear();
        window.sessionStorage.clear();
      }
    };
  }
}
