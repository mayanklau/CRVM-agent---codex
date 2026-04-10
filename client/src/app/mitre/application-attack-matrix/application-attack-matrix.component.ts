import { Component, OnInit } from '@angular/core';

export interface Technique {
  name: string;
  tag?: string;
}

export interface Tactic {
  tacticName: string;
  techniques: Technique[];
}

export interface MatrixPhase {
  phase: string;
  color: string;
  tactics: Tactic[];
}

@Component({
  selector: 'app-application-attack-matrix',
  templateUrl: './application-attack-matrix.component.html',
  styleUrl: './application-attack-matrix.component.scss'
})
export class ApplicationAttackMatrixComponent implements OnInit{

  matrixData: MatrixPhase[] = [
    {
      phase: 'Pre-Intrusion',
      color: '#f3d4d4',
      tactics: [
        {
          tacticName: 'Reconnaissance',
          techniques: [
            { name: 'Application API Specification Harvesting' },
            { name: 'Application Dependencies Mapping', },
            { name: 'Gather Application Configuration Information', },
            { name: 'Public Source Code and Artifacts Analysis', },
            { name: 'Reverse Engineering', },
          ]
        },
        {
          tacticName: 'Resource Development',
          techniques: [
            { name: 'Compromised Code Signing and Build Infrastructure', },
            { name: 'Develop Capabilities', tag: 'MITRE' },
            { name: 'Obtain Capabilities', tag: 'MITRE' },
            { name: 'Third-Party Dependency Poisoning', }
          ]
        }
      ]
    },
    {
      phase: 'Intrusion',
      color: '#f3aaaa',
      tactics: [
        {
          tacticName: 'Gain Access',
          techniques: [
            { name: 'Authentication Bypass', },
            { name: 'Content Injection (Network traffic)', tag: 'MITRE' },
            { name: 'External Remote Services', tag: 'MITRE' },
            { name: 'Service Standard API', },
            { name: 'Supply Chain Compromise', tag: 'MITRE' },
            { name: 'Valid Accounts', tag: 'MITRE' }
          ]
        },
        {
          tacticName: 'Payload Execution',
          techniques: [
            { name: 'Execution Using Standard Applicative Flow', },
            { name: 'Injection Exploitations', },
            { name: 'Remote Code Execution Exploitation', },
            { name: 'Request Forgery', }
          ]
        }
      ]
    },
    {
      phase: 'Post-Intrusion',
      color: '#b8dff8',
      tactics: [
        {
          tacticName: 'Deepening Control',
          techniques: [
            { name: 'C2 over App-Protocols', },
            { name: 'Disable Runtime Protection Service', },
            { name: 'Exploitation for Defense Evasion', tag: 'MITRE' },
            { name: 'Exploitation for Privilege Escalation', },
            { name: 'Implant Internal Image', tag: 'MITRE' },
            { name: 'Masquerading', tag: 'MITRE' },
            { name: 'Scheduled Task', tag: 'MITRE' },
            { name: 'Server Software Component', tag: 'MITRE' }
          ]
        },
        {
          tacticName: 'Expanding Control',
          techniques: [
            { name: 'Cloud Service Discovery', tag: 'MITRE' },
            { name: 'Exploitation for Credential Access', tag: 'MITRE' },
            { name: 'Exploitation of Remote Services', },
            { name: 'Service-to-Service Trust Abuse', tag: 'MITRE' },
            { name: 'Internal Data Harvesting', }
          ]
        }
      ]
    },
    {
      phase: 'Impact',
      color: '#c0d7f3',
      tactics: [
        {
          tacticName: 'Impact',
          techniques: [
            { name: 'Service Disruption', },
            { name: 'Data Destruction', tag: 'MITRE' },
            { name: 'Data Manipulation', tag: 'MITRE' },
            { name: 'Data Encryption', tag: 'MITRE' },
            { name: 'Data Exfiltration', },
            { name: 'Business Logic Manipulation', },
            { name: 'Resource Hijacking', tag: 'MITRE' },
            { name: 'Defacement', tag: 'MITRE' },
            { name: 'Financial Theft', }
          ]
        }
      ]
    }
  ];  

  constructor(){}

  ngOnInit(){

  }


}
