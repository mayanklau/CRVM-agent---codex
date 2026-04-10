import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../../../../services/theme.service';
import { CommonService } from '../../../../services/common.service';

@Component({
  selector: 'footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent implements OnInit {
  eyLogoDarkSrc: string = 'assets/images/EY-logo-black.png';
  eyLogoLightSrc: string = 'assets/images/ey-logo-white-1.png';
  eyLogoSrc: string = this.eyLogoLightSrc;
  showSidebar = false;

  constructor(
    private themeService: ThemeService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.themeService.getTheme().subscribe((theme) => {
      this.eyLogoSrc =
        theme === 'dark-theme' ? this.eyLogoLightSrc : this.eyLogoDarkSrc;
    });
    this.commonService.showSidebarSubject.subscribe((show: boolean) => {
      this.showSidebar = show;
    });
  }
}
