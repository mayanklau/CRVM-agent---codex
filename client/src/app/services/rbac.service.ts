import { Injectable } from '@angular/core';

export interface RbacPermission {
  MenuId: number;
  MenuUrl: string;
  Read: number;
  Write: number;
  Delete: number;
  ParentId: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class RbacService {
  private permissions: RbacPermission[] = [];

  constructor() {
    this.loadPermissions();
  }

  private loadPermissions(): void {
    const raw = localStorage.getItem('permissions');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.roles)) {
          this.permissions = parsed.roles as RbacPermission[];
        } else if (Array.isArray(parsed)) {
          this.permissions = parsed as RbacPermission[];
        } else {
          this.permissions = [];
        }
      } catch (e) {
        this.permissions = [];
      }
    }
  }

  refresh(): void {
    this.loadPermissions();
  }

  getAllPermissions(): RbacPermission[] {
    return this.permissions;
  }

  findPermissionByUrl(url: string): RbacPermission | undefined {
    const matchingPermissions = this.permissions.filter((p) =>
      url.startsWith(p.MenuUrl)
    );

    if (matchingPermissions.length === 0) {
      return undefined;
    }

    return matchingPermissions.reduce((prev, curr) =>
      curr.MenuUrl.length > prev.MenuUrl.length ? curr : prev
    );
  }

  canRead(url: string): boolean {
    const perm = this.findPermissionByUrl(url);
    return perm?.Read === 1;
  }

  canWrite(url: string): boolean {
    const perm = this.findPermissionByUrl(url);
    return perm?.Write === 1;
  }

  canDelete(url: string): boolean {
    const perm = this.findPermissionByUrl(url);
    return perm?.Delete === 1;
  }

  getPermissionsForUrl(url: string): Partial<RbacPermission> | null {
    const perm = this.findPermissionByUrl(url);
    if (!perm) return null;
    return {
      Read: perm.Read,
      Write: perm.Write,
      Delete: perm.Delete,
    };
  }
}
