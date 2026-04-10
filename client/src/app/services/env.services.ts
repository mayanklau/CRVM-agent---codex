import { Injectable } from '@angular/core';

interface RuntimeEnv {
  rbvmUrl?: string;
  assetUrl?: string;
  aiPostureUrl?: string;
  redTeamUrl?: string;
  reportUrl?: string;
  otpFeatureFlag?: { [key: string]: boolean };
  PASS_key?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class EnvService {
  private _env: RuntimeEnv = {};

  constructor() {
    this._env = (window as any).__env || {};
  }

  get(key: keyof RuntimeEnv): any {
    return this._env[key];
  }

  getAll(): RuntimeEnv {
    return this._env;
  }
}
