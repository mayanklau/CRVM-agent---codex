import { Component } from '@angular/core';
import { CommonService } from '../../services/common.service';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-mitre-navigator',
  templateUrl: './mitre-navigator.component.html',
  styleUrl: './mitre-navigator.component.scss'
})
export class MitreNavigatorComponent {
 constructor(
    private commonService: CommonService,
    private messageService:MessageService,
  ){}
  objective=[
    {
      heading: 'Prevent or Avoid',
      headingTooltip: 'Preclude the successful execution of an attack or the realization of adverse conditions.'
    },
    {
      heading: 'Prepare',
      headingTooltip: 'Maintain a set of realistic courses of action that address predicted or anticipated adversity.'
    },
    {
      heading: 'Continue',
      headingTooltip: 'Maximize the duration and viability of essential mission or business functions during adversity.'
    },
    {
      heading: 'Constrain',
      headingTooltip: 'Limit damage from adversity.'
    },
    {
      heading: 'Reconstitute',
      headingTooltip: 'Restore as much mission or business functionality as possible after adversity.'
    },
    {
      heading: 'Understand',
      headingTooltip: 'Maintain useful representations of mission and business dependencies and the status of resources with respect to possible adversity.'
    },
    {
      heading: 'Transform',
      headingTooltip: 'Modify mission or business functions and supporting processes to handle adversity and address environmental changes more effectively.'
    },
    {
      heading: 'Re-Architect',
      headingTooltip: 'Modify architectures to handle adversity and address environmental changes more effectively.'
    },
  ]
  cardData = [
    {
      heading: 'Adaptive Response',
      items: [
        { label: 'Dynamic Reconfiguration', tooltip: 'Make changes to individual systems, system elements, components, or sets of cyber resources to change functionality or behavior without interrupting service.' },
        { label: 'Dynamic Resource Allocation', tooltip: 'Change the allocation of resources to tasks or functions without terminating critical functions or processes.' },
        { label: 'Adaptive Management', tooltip: 'Change how mechanisms are used based on changes in the operational environment as well as changes in the threat environment.' }
      ],
      headingTooltip: 'Implement agile cyber courses of action to manage risks.'
    },
    {
      heading: 'Realignment',
      items: [
        { label: 'Specialization', tooltip: 'Modify the design of, augment, or configure critical cyber resources uniquely for the mission or business function to improve trustworthiness.' },
        { label: 'Restriction', tooltip: 'Remove or disable unneeded functionality or connectivity, or add mechanisms to reduce the chance of vulnerability or failure.' },
        { label: 'Purposing', tooltip: 'Ensure systems containing cyber resources are used consistent with critical mission or business function purposes.' }
      ],
      headingTooltip: 'Align system resources with core aspects of organizational missions or business functions.'
    },
    {
      heading: 'Redundancy',
      items: [
        { label: 'Replication', tooltip: 'Duplicate hardware, information, backups, or functionality in multiple locations and keep them synchronized.' },
        { label: 'Surplus Capacity', tooltip: 'Maintain extra capacity for information storage, processing, or communications.' },
        { label: 'Protected Backup and Restore', tooltip: 'Back up information and software (including configuration data and virtualized resources) in a way that protects its confidentiality, integrity, and authenticity, and enable restoration in case of disruption or corruption.' }
      ],
      headingTooltip: 'Provide multiple protected instances of critical resources.'
    },
    {
      heading: 'Segmentation',
      items: [
        { label: 'Dynamic Segmentation and Isolation', tooltip: 'Change the configuration of enclaves or protected segments, or isolate resources, while minimizing operational disruption.' },
        { label: 'Predefined Segmentation', tooltip: 'Define enclaves, segments, or other types of resource sets based on criticality and trustworthiness, so that they can be protected separately and, if necessary, isolated.' }
      ],
      headingTooltip: 'Define and separate system elements based on criticality and trustworthiness.'
    },
    {
      heading: 'Sustained Integrity',
      items: [
        { label: 'Provenance Tracking', tooltip: 'Identify and track the provenance of data, software, or hardware elements.' },
        { label: 'Integrity Checks', tooltip: 'Apply and validate checks of the integrity or quality of information, components, or services.' },
        { label: 'Behavior Validation', tooltip: 'Validate the behavior of a system, service, or device against defined or emergent criteria (e.g., requirements, patterns of prior usage).' }
      ],
      headingTooltip: 'Ascertain whether critical system elements have been corrupted.'
    },
    {
      heading: 'Unpredictability',
      items: [
        { label: 'Contextual Unpredictability', tooltip: 'Change behavior or state in ways that are determined randomly or by complex functions.' },
        { label: 'Temporal Unpredictability', tooltip: 'Change behavior or state at times that are determined randomly or by complex functions.' }
      ],
      headingTooltip: 'Make changes randomly or unpredictably.'
    },
    {
      heading: 'Analytic Monitoring',
      items: [
        { label: 'Forensic and Behavioral Analysis', tooltip: 'Analyze adversary TTPs, including observed behavior as well as malware and other artifacts left behind by adverse events.' },
        { label: 'Sensor Fusion and Analysis', tooltip: 'use and analyze monitoring data and analysis results from different information sources or at different times, together with externally provided threat intelligence.' },
        { label: 'Monitoring and Damage Assessment', tooltip: 'Monitor and analyze behavior and characteristics of components and resources to look for indicators of adversary activity, and to detect and assess damage from adversity.' }
      ],
      headingTooltip: 'Monitor and analyze a wide range of properties and behaviors on an ongoing basis and in a coordinated way.'
    },
    {
      heading: 'Coordinated Protection',
      items: [
        { label: 'Calibrated Defense-in-Depth', tooltip: 'Provide complementary protective mechanisms at different architectural layers or in different locations, calibrating the strength and number of mechanisms to resource value.' },
        { label: 'Consistency Analysis', tooltip: 'Determine whether and how protections can be applied in a coordinated, consistent way that minimizes interference, potential cascading failures, or coverage gaps.' },
        { label: 'Self-Challenge', tooltip: 'Affect mission/business processes or system elements adversely in a controlled manner, to validate the effectiveness of protections and to enable proactive response and improvement.' },
        { label: 'Orchestration', tooltip: 'Coordinate the ongoing behavior of mechanisms and processes at different layers, in different locations, or implemented for different aspects of trustworthiness to avoid causing cascading failures, interference, or coverage gaps.' }
      ],
      headingTooltip: 'Coordinated efforts to protect systems using multiple security layers.'
    },
    {
      heading: 'Deception',
      items: [
        { label: 'Misdirection', tooltip: 'Maintain deception resources or environments and direct adversary activities there.' },
        { label: 'Disinformation', tooltip: 'Provide deliberately misleading information to adversaries.' },
        { label: 'Obfuscation', tooltip: 'Hide, transform, or otherwise obfuscate information from the adversary.' },
        { label: 'Tainting', tooltip: 'Embed covert capabilities in resources.' }
      ],
      headingTooltip: 'Mislead, confuse, hide critical assets from, or expose covertly tainted assets to, the adversary.'
    },
    {
      heading: 'Diversity',
      items: [
        { label: 'Information Diversity', tooltip: 'Using diverse types of data to prevent single points of failure.' },
        { label: 'Synthetic Diversity', tooltip: 'Provide information from different sources or transform information in different ways.' },
        { label: 'Design Diversity', tooltip: 'Use different designs to meet the same requirements or provide equivalent functionality.' },
        { label: 'Architectural Diversity', tooltip: 'Use multiple sets of technical standards, different technologies, and different architectural patterns.' },
        { label: 'Path Diversity', tooltip: 'Provide multiple independent paths for command, control, and communications.' },
        { label: 'Supply Chain Diversity', tooltip: 'Use multiple independent supply chains for critical components.' }
      ],
      headingTooltip: 'Use heterogeneity to minimize common mode failures, particularly attacks exploiting common vulnerabilities.'
    },
    {
      heading: 'Dynamic Positioning',
      items: [
        { label: 'Fragmentation', tooltip: 'Fragment information and distribute it across multiple components.' },
        { label: 'Distributed Functionality', tooltip: 'Decompose a function or application into smaller functions and distribute those functions across multiple components.' },
        { label: 'Asset Mobility', tooltip: 'Securely move physical resources.' },
        { label: 'Functional Relocation of Cyber Resources', tooltip: 'Change the location of cyber resources that provide functionality or information, either by moving the assets or by transferring functional responsibility.' },
        { label: 'Functional Relocation of Sensors', tooltip: 'Relocate sensors, or reallocate responsibility for specific sensing tasks, to look for indicators of adverse events.' }
      ],
      headingTooltip: 'Distribute and dynamically relocate functionality or system resources.'
    },
    {
      heading: 'Contextual Awareness',
      items: [
        { label: 'Dynamic Threat Awareness', tooltip: 'Maintain current information about threat actors, indicators, and potential, predicted, and observed adverse events.' },
        { label: 'Mission Dependency and Status Visualization', tooltip: 'Maintain current information about the status of missions or business functions, dependencies on resources, and the status of those resources with respect to threats.' },
        { label: 'Dynamic Resource Awareness', tooltip: 'Maintain current information about resources, status of resources, and resource connectivity.' }
      ],
      headingTooltip: 'Construct and maintain current representations of the posture of missions or business functions considering cyber events and cyber courses of action.'
    },
    {
      heading: 'Non-Persistence',
      items: [
        { label: 'Non-Persistent Connectivity', tooltip: 'Establish connections on demand, and terminate connections when no longer needed.' },
        { label: 'Non-Persistent Services', tooltip: 'Refresh services periodically, or generate services on demand and terminate services when no longer needed.' },
        { label: 'Non-Persistent Information', tooltip: 'Refresh information periodically, or generate information on demand, and delete it when no longer needed.' }
      ],
      headingTooltip: 'Generate and retain resources as needed or for a limited time.'
    },
    {
      heading: 'Privilege Restriction',
      items: [
        { label: 'Dynamic Privileges', tooltip: 'Elevate or decrease privileges assigned to a user, process, or service based on transient or contextual factors.' },
        { label: 'Attribute-Based Usage Restriction', tooltip: 'Define, assign, maintain, and apply usage restrictions on systems containing cyber resources based on the criticality of missions or business functions and other attributes (e.g., data sensitivity).' },
        { label: 'Trust-Based Privilege Management', tooltip: 'Define, assign, and maintain privileges associated with active entities, based on established trust criteria, consistent with principles of least privilege.' }
      ],
      headingTooltip: 'Restrict privileges based on attributes of users and system elements as well as on environmental factors.'
    }
  ];  
  downloadpage(){
    this.messageService.add({
      key: 'downloadToast',
      severity: 'info',
      summary: 'Downloading...',
      detail: 'Your download is in progress.',
      sticky: true, // Keep the toast open until updated
    });
  
    this.commonService.downloadPDF("CREF")
      .then(() => {
        this.messageService.clear('downloadToast'); // Remove loading toast
        this.messageService.add({
          key: 'downloadToast',
          severity: 'success',
          summary: 'Download Complete',
          detail: 'Your PDF has been downloaded successfully.',
          life: 3000,
        });
      })
      .catch((error) => {
        this.messageService.clear('downloadToast'); // Remove loading toast
        this.messageService.add({
          key: 'downloadToast',
          severity: 'error',
          summary: 'Download Failed',
          detail: 'An error occurred while downloading the PDF.',
          life: 3000,
        });

      });
  }
  

}

