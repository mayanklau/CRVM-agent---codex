import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { RbacService } from '../../services/rbac.service';

@Directive({
  selector: '[rbacRead]',
})
export class RbacReadDirective {
  constructor(
    private tpl: TemplateRef<any>,
    private vc: ViewContainerRef,
    private rbac: RbacService
  ) {}

  @Input() set rbacRead(url: string) {
    this.vc.clear();
    if (this.rbac.canRead(url)) {
      this.vc.createEmbeddedView(this.tpl);
    }
  }
}

@Directive({
  selector: '[rbacWrite]',
})
export class RbacWriteDirective {
  constructor(
    private tpl: TemplateRef<any>,
    private vc: ViewContainerRef,
    private rbac: RbacService
  ) {}

  @Input() set rbacWrite(url: string) {
    this.vc.clear();
    if (this.rbac.canWrite(url)) {
      this.vc.createEmbeddedView(this.tpl);
    }
  }
}

@Directive({
  selector: '[rbacDelete]',
})
export class RbacDeleteDirective {
  constructor(
    private tpl: TemplateRef<any>,
    private vc: ViewContainerRef,
    private rbac: RbacService
  ) {}

  @Input() set rbacDelete(url: string) {
    this.vc.clear();
    if (this.rbac.canDelete(url)) {
      this.vc.createEmbeddedView(this.tpl);
    }
  }
}
