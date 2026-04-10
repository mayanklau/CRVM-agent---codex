import {
  Component,
  OnInit,

} from "@angular/core";
import { DialogService } from "primeng/dynamicdialog";
import { CommonService } from "../../../services/common.service";
import { LoaderService } from "../../../services/loader.service";
import { Router } from "@angular/router";
import { MenuItem } from "primeng/api";
import { Subscription } from "rxjs";
import { ThemeService } from "../../../services/theme.service";
import { colorMappingAsset } from "../../shared/constants/colorMapping";
import { graphic } from "echarts";
import { MessageService } from "primeng/api";
@Component({
  selector: "app-asset-score",
  templateUrl: "./asset-score.component.html",
  styleUrl: "./asset-score.component.scss",
})
export class AssetScoreComponent implements OnInit {
  degree: number = 0;
  mispFeed: any;
  map: any;
  activeTab: number = 0;
  hideImg: boolean = true;
  activeMalware: any;
  activeThreat: any;
  activeTargetVictim: any;
  areaOptions: any;
  barOptions2: any;
  barOptions3: any;
  Hpl1: any;
  Hpl2: any;
  Hpl3: any;
  zoneId: number = 1;
  scannerId: number = 1;
  severityClassificationDetails!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
    }[];
  };
  riskClassificationDetails!: {
    labels: string[];
    datasets: {
      label: string;
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
      barThickness: any;
      borderRadius: any;
      borderColor: string[];
      borderWidth: number;
    }[];
  };
  hardwareTypeDetails: any;
  severityClassificationData: any;
  riskClassificationData: any[] = [];
  lineOptions: any;
  hardwareTypeData: any;
  hardwareUserInteractionData: any[] = [];
  hardwareUserInteractionDetails!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
      borderColor: any;
    }[];
  };
  OSCategoryData: any[] = [];
  OSCategoryDetails!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
    }[];
  };

  legends = [
    { name: "High", color: "#832321" },
    { name: "Medium", color: "#A52D29" },
    { name: "Low", color: "#D76662" },
    { name: "Others", color: '#51403F' }
  ];

  chartData = [
    { name: "High", value: 0, width: "1%", color: "#832321" },
    { name: "Medium", value: 0, width: "1%", color: "#A52D29" },
    { name: "Low", value: 0, width: "1%", color: "#D76662" },
    { name: "Others", value: 0, width: "1%", color: "#D76662"}
  ];
  options: { indexAxis: string; plugins: { legend: { display: boolean } } };
  hardwareComplexityDetails!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
      borderRadius: any;
      borderColor: string[];
      borderWidth: number;
      barThickness: number;
    }[];
  };
  barOptions: any;
  hardwareLocationDetails: any;
  horizontalBarOptions: any;
  hardwarePrivilegesRequiredDetails!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
      barThickness: number;
      borderRadius: number;
    }[];
  };
  AssetDataClassification: any;

  dataClassificationData: any[] = [];
  hardwareComplexityData: any;
  hardwareLocationData: any[] = [];
  hardwarePrivilegesRequiredData: any[] = [];
  pieOptions: any;
  baroptions: any;
  showList: boolean = false;
  impactList: boolean = false;
  type!: string;
  pathParam: string = "";
  scanner: string = "tenable";

  items: MenuItem[] = [];
  showDetails: boolean = false;
  chartDetails!: {
    labels: string[];
    datasets: {
      data: any[];
      backgroundColor: string[];
      hoverBackgroundColor: string[];
    }[];
  };
  parameterData: any;
  chartType: string = "";
  pageNumber: any;
  pageSize: any;
  envScore: any;
  environmentGaugeChart: any;
  lightTheme: boolean = false;
  previousScanRefNumber: any;
  previousZoneId: number = 1;
  previousScannerId: number = 1;
  guageOption: any;
  CIAhardware: any;
  CIAdata: any;
  CIAapi: any;
  CIAMetricsData: any;
  CIAsoftware: any;
  CIAHumanres: any;
  CIAdatabase: any;
  CIAGlobal: any;
  Riskimpact: any;
  metricData: any;
  hardwareAvailability: any;
  hardwareIntegrity: any;
  hardwareConfidentiality: any;
  softwareAvailability: any;
  softwareIntegrity: any;
  softwareConfidentiality: any;
  dataAvailability: any;
  dataIntegrity: any;
  dataConfidentiality: any;
  databaseAvailability: any;
  databaseIntegrity: any;
  databaseConfidentiality: any;
  apiAvailability: any;
  apiIntegrity: any;
  apiConfidentiality: any;
  humanresAvailability: any;
  humanresIntegrity: any;
  humanresConfidentiality: any;
  departmentWiseData: any[] = [];
  departmentWiseDetails: any = {}

  constructor(
    private commonService: CommonService,
    private loaderService: LoaderService,
    public dialogService: DialogService,
    private themeSeverice: ThemeService,
    private messageService: MessageService
  ) {
    this.options = {
      indexAxis: "y",
      plugins: {
        legend: {
          display: false,
        },
      },
    };

    this.pieOptions = {
      cutout: "60%",
      plugins: {
        legend: {
          display: true,
          position: "right",
          labels: {
            usePointStyle: true,
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
            },
            color: "#a1a1aa",
          },
          color: "#a1a1aa",
        },
      },
    };

    this.lineOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      plugins: {
        legend: {
          display: false,
          labels: {
            color: "#d8d8d8",
            font: {
              size: (2 * window.innerHeight) / 100,
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: "gray",
            font: {
              size: (2 * window.innerHeight) / 100,
            },
          },
          grid: {
            color: "transparent",
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: "gray",
            font: {
              size: (2 * window.innerHeight) / 100,
            },
          },
          grid: {
            color: "transparent",
            drawBorder: false,
          },
        },
      },
    };

    this.barOptions2 = {
      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 1.3,
      plugins: {
        legend: {
          display: false,
          position: "top",
          labels: {
            usePointStyle: true,
            font: {
              size: 9,
              color: "#a1a1aa",
            },
            color: "#a1a1aa",
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: "#8a8a9b",
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
          grid: {
            color: "transparent",
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: "#8a8a9b",
            font: {
              family: '"ey_interstate", sans-serif',
              size: (2 * window.innerHeight) / 100,
              weight: 500,
            },
          },
          grid: {
            color: "#1a1a24",
            drawBorder: false,
          },
        },
      },
    };

    this.barOptions3 = {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: true,
          callbacks: {
            label: (tooltipItem: any) => {
              const label = tooltipItem.label || "";
              return `Click to view details of: ${label}`;
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: "#d8d8d8" },
          grid: { color: "transparent", drawBorder: false },
        },
        y: {
          ticks: { color: "#d8d8d8" },
          grid: { color: "transparent", drawBorder: false },
        },
      },
      elements: {
        bar: {
          borderRadius: 5,
          barThickness: 20,
          hoverBackgroundColor: "#FFCE56",
        },
      },
    };
  }

  private _subscriptions: Subscription[] = [];

  ngOnInit() {
    let zoneScannerSub = this.commonService.currentZone.subscribe((zoneId) => {
      this.zoneId = zoneId;
      this.scannerId = Number(this.commonService.currentScanner);
      const newScanRefNumber = Number(this.commonService.currentRefNumber);
      if (
        newScanRefNumber !== this.previousScanRefNumber ||
        this.zoneId !== this.previousZoneId ||
        this.scannerId !== this.previousScannerId
      ) {
        this.showList = false;
        this.previousScanRefNumber = newScanRefNumber;
        this.previousZoneId = this.zoneId;
        this.previousScannerId = this.scannerId;
        this.intializeAssetScore();
        this.intializeImpact();
      }
    });
    this._subscriptions.push(zoneScannerSub);
    this.themeSeverice.themeSubject.subscribe((res: any) => {
      this.lightTheme = res === "light-theme";
      this.getenvironmentscore();
    });
  }

  intializeAssetScore() {
    this.getRiskClassificationDetails();
    this.getHardwareTypeDetails();
    this.getOSCategoryDetails();
    this.getHardwareUserInteraction();
    this.getHardwareComplexity();
    this.getHardwareLocation();
    this.getHardwarePrivilegesRequired();
    this.getDepartmentWiseCounts();
  }

  intializeImpact() {
    // this.CIAHardware();
    // this.CIAApi();
    // this.CIAData();
    // this.CIADatabase();
    // this.CIAHumanRes();
    // this.CIASoftware();
    this.CIAglobal();
    this.RiskImpact();
    // this.HardwareAvailability();
    // this.HardwareConfidentiality();
    // this.HardwareIntegrity();
    // this.SoftwareConfidentiality();
    // this.SoftwareIntegrity();
    // this.SoftwareAvailability();
    // this.DataAvailability();
    // this.DataConfidentiality();
    // this.DataIntegrity();
    // this.DatabaseAvailability();
    // this.DatabaseConfidentiality();
    // this.DatabaseIntegrity();
    // this.ApiAvailability();
    // this.ApiConfidentiality();
    // this.ApiIntegrity();
    // this.HumanresAvailability();
    // this.HumanresConfidentiality();
    // this.HumanresIntegrity();
    this.getCiaApiMetrics();
    this.getCiaDataMetrics();
    this.getCiaDataBaseMetrics();
  }

  getCiaDataBaseMetrics(){
    this.commonService
      .commonApiMethod('assetUrl', "GET", "getAllCIA", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type:'Database'
      })
      .subscribe(
        (response: any) => {
          this.CIAdatabase = response.payload.score
          this.databaseAvailability = response.payload.availabilityScore
          this.databaseConfidentiality = response.payload.confidentialityScore
          this.databaseIntegrity = response.payload.integrityScore
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAdatabase = 0;
          this.databaseAvailability = 0;
          this.databaseConfidentiality = 0;
          this.databaseIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

    getCiaDataMetrics(){
    this.commonService
      .commonApiMethod('assetUrl', "GET", "getAllCIA", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type:'Data'
      })
      .subscribe(
        (response: any) => {
          this.CIAdata = response.payload.score
          this.dataAvailability = response.payload.availabilityScore
          this.dataConfidentiality = response.payload.confidentialityScore
          this.dataIntegrity = response.payload.integrityScore
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAdata = 0;
          this.dataAvailability = 0;
          this.dataConfidentiality = 0;
          this.dataIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  getCiaApiMetrics(){
    this.commonService
      .commonApiMethod('assetUrl', "GET", "getAllCIA", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
        type:'Api'
      })
      .subscribe(
        (response: any) => {
          this.CIAapi = response.payload.score
          this.apiAvailability = response.payload.availabilityScore
          this.apiConfidentiality = response.payload.confidentialityScore
          this.apiIntegrity = response.payload.integrityScore
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAapi = 0;
          this.apiAvailability = 0;
          this.apiConfidentiality = 0;
          this.apiIntegrity = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  getRiskLabel(value: any): string {
    if (value == null || isNaN(value)) return "";
    if (value < 4) return "Low Risk";
    else if (value < 6) return "Medium Risk";
    else if (value < 8) return "High Risk";
    else return "Critical Risk";
  }

  getenvironmentscore() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "envScore", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.envScore = res.result.envScore;
          let globaEnvScore = Number(this.envScore);
          let currentPercentage = globaEnvScore / 10;
          let gaugeColors: [number, any][] = [
            [
              0.2,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: "#85b9fd" },
                { offset: 0, color: "#1275c1" },
              ]),
            ],
            [
              0.4,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: "#34ce63" },
                { offset: 0, color: "#1f893f" },
              ]),
            ],
            [
              0.6,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: "#ff9831" },
                { offset: 0, color: "#b26100" },
              ]),
            ],
            [
              0.8,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: "#ff9831" },
                { offset: 0, color: "#FFE600" },
              ]),
            ],
            [
              1.0,
              new graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 1, color: "#ff9783" },
                { offset: 0, color: "#ea011d" },
              ]),
            ],
          ];

          let selectedGradient = gaugeColors[gaugeColors.length - 1][1];
          for (let i = 0; i < gaugeColors.length; i++) {
            if (currentPercentage <= gaugeColors[i][0]) {
              selectedGradient = gaugeColors[i][1];
              break;
            }
          }

          let dynamicColors: [number, any][] = [
            [currentPercentage, selectedGradient],
            [1, "#33333e"],
          ];
          this.guageOption = {
            series: [
              {
                type: "gauge",
                min: 0,
                max: 10,
                axisLine: {
                  lineStyle: {
                    width: 10,
                    color: dynamicColors,
                  },
                },
                pointer: {
                  width: 5,
                  length: "50%",
                  itemStyle: {
                    color: this.lightTheme ? "#000" : "#4e4e5d",
                  },
                },
                axisTick: { show: false },
                splitLine: {
                  distance: -10,
                  length: 10,
                  lineStyle: {
                    color: this.lightTheme ? "#1B1B1B" : "#1a1a24",
                    width: 2,
                  },
                },
                axisLabel: {
                  color: this.lightTheme ? "#000" : "white",
                  distance: -14,
                  fontSize: (2 * window.innerHeight) / 100,
                  formatter: (value: number): string =>
                    Math.round(value).toString(),
                },
                detail: {
                  fontSize: 20,
                  valueAnimation: true,
                  color: this.lightTheme ? "#000" : "white",
                },
                data: [{ value: globaEnvScore }],
              },
            ],
          };
        },
        (err: any) => {
          this.loaderService.hide();
          this.envScore = 0;
          this.environmentGaugeChart = {};
        }
      );
  }

  getRiskClassificationDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "assetClassficationChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.riskClassificationData = res.result;
          const backgroundColor = this.riskClassificationData.map(
            (item: any) => colorMappingAsset[item.key] || "#cccccc"
          );
          this.riskClassificationDetails = {
            labels: this.riskClassificationData.map((item: any) => item.key),
            datasets: [
              {
                label: "Risk Classification",
                data: this.riskClassificationData.map(
                  (item: any) => item.count
                ),
                backgroundColor: backgroundColor,
                hoverBackgroundColor: backgroundColor,
                barThickness: 10,
                borderRadius: 1,
                borderColor: backgroundColor,
                borderWidth: 1,
              },
            ],
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.riskClassificationData = [];
          this.riskClassificationDetails = {
            labels: [],
            datasets: [
              {
                label: "",
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                barThickness: [],
                borderRadius: [],
                borderColor: [],
                borderWidth: 0,
              },
            ],
          };
        }
      );
  }

  riskClassificationList(event: any) {
    let idx = event.element.index;
    let data = this.riskClassificationData[idx].key;
    this.type = "risk-class";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "Asset Classification",
      command: () => this.changeDisplay("risk-class"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.riskClassificationDetails;
    this.parameterData = this.riskClassificationData;
  }

  getHardwareTypeDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "assetTypeChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.loaderService.hide();
          this.hardwareTypeData = res.result;
          const backgroundColor = this.hardwareTypeData.map(
            (item: any) => colorMappingAsset[item.key] || "#cccccc"
          );
          this.hardwareTypeDetails = {
            labels: this.hardwareTypeData.map(
              (item: any) => `${item.key}:${item.count}`
            ),
            datasets: [
              {
                data: this.hardwareTypeData.map((item: any) => item.count),
                backgroundColor: backgroundColor,
                hoverBackgroundColor: backgroundColor,
                borderColor: ["transparent"],
              },
            ],
          };
        },
        (err: any) => {
          this.loaderService.hide();
          this.hardwareTypeData = [];
          this.hardwareTypeDetails = {
            labels: [],
            datasets: [
              {
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                borderColor: [""],
              },
            ],
          };
        }
      );
  }

  hardwareType(event: any) {
    let data = this.hardwareTypeData[event.element.index].key;
    this.type = "asset-type";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "Asset Type",
      command: () => this.changeDisplay("asset-type"),
    });
    this.showList = true;
    this.chartType = "doughnut";
    this.chartDetails = this.hardwareTypeDetails;
    this.parameterData = this.hardwareTypeData;
  }

  getHardwareUserInteraction() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "userInteractionChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.hardwareUserInteractionData = res.result;

          const backgroundColor = this.hardwareUserInteractionData.map(
            (item: any) => colorMappingAsset[item.key] || "#cccccc"
          );

          this.hardwareUserInteractionDetails = {
            labels: this.hardwareUserInteractionData.map(
              (item: any) => `${item.key}:${item.count}`
            ),
            datasets: [
              {
                data: this.hardwareUserInteractionData.map(
                  (item: any) => item.count
                ),
                backgroundColor: backgroundColor,
                hoverBackgroundColor: backgroundColor,
                borderColor: backgroundColor,
              },
            ],
          };

          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.hardwareUserInteractionData = [];
          this.hardwareUserInteractionDetails = {
            labels: [],
            datasets: [
              {
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                borderColor: [""],
              },
            ],
          };
        }
      );
  }

  hardwareUserInteraction(event: any) {
    let idx = event.element.index;
    let data = this.hardwareUserInteractionData[idx].key;
    this.type = "user-interaction";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "User Interaction",
      command: () => this.changeDisplay("user-interaction"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.hardwareUserInteractionDetails;
    this.parameterData = this.hardwareUserInteractionData;
  }

  getOSCategoryDetails() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "osClassficationChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.OSCategoryData = res.result;
          const backgroundColor = this.OSCategoryData.map(
            (item: any) => colorMappingAsset[item.key] || "#cccccc"
          );
          this.OSCategoryDetails = {
            labels: this.OSCategoryData.map(
              (item: any) => `${item.key}:${item.count}`
            ),
            datasets: [
              {
                data: this.OSCategoryData.map((item: any) => item.count),
                backgroundColor: backgroundColor,
                hoverBackgroundColor: backgroundColor,
                borderColor: ["rgb(233, 233, 233)"],
                borderWidth: 0,
              },
            ],
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.OSCategoryData = [];
          this.OSCategoryDetails = {
            labels: [],
            datasets: [
              {
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                borderColor: ["transparent"],
                borderWidth: 0,
              },
            ],
          };
        }
      );
  }

  getDepartmentWiseCounts() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "departmentWiseCount", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
        this.loaderService.hide();
        this.departmentWiseData = res.result || [];
        const colorMappingAsset: any = {
          Finance: '#1de81c',
          HR: '#ffff01  ',
          IT: '#db7227',
          Security: '#fcc314',
        };
        const backgroundColor = this.departmentWiseData.map(
          (item: any) => colorMappingAsset[item.key] || '#cccccc'
        );
        this.departmentWiseDetails = {
          labels: this.departmentWiseData.map((item: any) => item.key),
          datasets: [
            {
              label: 'Department',
              data: this.departmentWiseData.map((item: any) => item.count),
              backgroundColor: backgroundColor,
              hoverBackgroundColor: backgroundColor,
              barThickness: 10,
              borderRadius: 1,
              borderColor: backgroundColor,
              borderWidth: 1,
            },
          ],
        };
      },
      (err: any) => {
        this.loaderService.hide();
        this.departmentWiseData = [];
        this.departmentWiseDetails = {
          labels: [],
          datasets: [
            {
              label: '',
              data: [],
              backgroundColor: [],
              hoverBackgroundColor: [],
              barThickness: [],
              borderRadius: [],
              borderColor: [],
              borderWidth: 0,
            },
          ],
        };
      }
    );
  }

  departmentWiseCounts(event: any) {
    let idx = event.element.index;
    let data = this.departmentWiseData[idx].key;
    this.type = "department-details";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "Department Classification",
      command: () => this.changeDisplay("department-details"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.departmentWiseDetails;
    this.parameterData = this.departmentWiseData;
  }


  OScategory(index: number) {
    let data = this.OSCategoryData[index].key;
    this.type = "asset-os";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "Asset OS Category",
      command: () => this.changeDisplay("asset-os"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.OSCategoryDetails;
    this.parameterData = this.OSCategoryData;
  }

  getHardwareComplexity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "harwareComplexityChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.hardwareComplexityData = res.result;
          this.mapDataToChart();
          const backgroundColor = this.hardwareComplexityData.map(
            (item: any) => colorMappingAsset[item.key] || "#cccccc"
          );
          this.hardwareComplexityDetails = {
            labels: this.hardwareComplexityData.map((item: any) => item.key),
            datasets: [
              {
                data: this.hardwareComplexityData.map(
                  (item: any) => item.count
                ),
                backgroundColor: backgroundColor,
                hoverBackgroundColor: backgroundColor,
                borderRadius: 2,
                borderColor: backgroundColor,
                borderWidth: 1,
                barThickness: 10,
              },
            ],
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.hardwareComplexityData = [];
          this.hardwareComplexityDetails = {
            labels: [],
            datasets: [
              {
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                borderRadius: 0,
                borderColor: [],
                borderWidth: 0,
                barThickness: 0,
              },
            ],
          };
        }
      );
  }

  hardwareComplexity(index: any) {
    let data = this.hardwareComplexityData[index];
    this.type = "hardware-complexity";
    this.pathParam = index;
    this.updateBreadCrumb({
      label: "Hardware Complexity",
      command: () => this.changeDisplay("hardware-complexity"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.hardwareComplexityDetails;
    this.parameterData = this.hardwareComplexityData;
  }

  getHardwareLocation() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "exploitabilityProximityChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.hardwareLocationData = res.result;
          this.hardwareLocationDetails = {
            labels: this.hardwareLocationData.map((item: any) => item.key),
            datasets: [
              {
                label: "Number Of Relationships",
                backgroundColor: [
                  "rgba(54, 28, 117,0.45)",
                  "rgba(94, 54, 188,0.45)",
                  "rgba(137, 101, 204,0.45)",
                  "rgba(176, 148, 220,0.45)",
                ],
                borderColor: [
                  "rgb(54, 28, 117)",
                  "rgb(94, 54, 188)",
                  "rgb(137, 101, 204)",
                  "rgb(176, 148, 220)",
                ],
                data: this.hardwareLocationData.map((item: any) => item.count),
                barThickness: 10,
                borderWidth: 1,
              },
            ],
          };
          this.barOptions = {
            plugins: {
              legend: {
                labels: {
                  usePointStyle: true,
                  color: "#fff",
                  font: {
                    size: "9",
                  },
                },
              },
            },
            scales: {
              x: {
                ticks: {
                  color: "#5c85b8",
                  font: {
                    family: "Arial",
                    weight: "bold",
                    size: "9",
                    color: "#fff",
                  },
                },
                grid: {
                  color: "#5c85b8",
                  drawBorder: false,
                },
              },
              y: {
                ticks: {
                  color: "#5c85b8",
                },
                grid: {
                  color: "#5c85b8",
                  drawBorder: false,
                },
              },
            },
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.hardwareLocationData = [];
          this.hardwareLocationDetails = {
            labels: [],
            datasets: [
              {
                label: "",
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                barThickness: 0,
                borderRadius: 0,
              },
            ],
          };
        }
      );
  }

  hardwarelocation(event: any) {
    let idx = event.element.index;
    let data = this.hardwareLocationData[idx].key;
    this.type = "hardware-location";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "Exploitability Proximity",
      command: () => this.changeDisplay("hardware-location"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.hardwareLocationDetails;
    this.parameterData = this.hardwareLocationData;
  }

  getHardwarePrivilegesRequired() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "hardwarePrivelegesChartData", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (res: any) => {
          this.hardwarePrivilegesRequiredData = res.result;
          this.Hpl1 = parseInt(
            this.hardwarePrivilegesRequiredData[0].count,
            10
          );
          this.Hpl2 = parseInt(
            this.hardwarePrivilegesRequiredData[1].count,
            10
          );
          this.Hpl3 = parseInt(
            this.hardwarePrivilegesRequiredData[2].count,
            10
          );
          const backgroundColor = this.hardwarePrivilegesRequiredData.map(
            (item: any) => colorMappingAsset[item.key] || "#cccccc"
          );
          this.hardwarePrivilegesRequiredDetails = {
            labels: this.hardwarePrivilegesRequiredData.map(
              (item: any) => item.key
            ),
            datasets: [
              {
                data: this.hardwarePrivilegesRequiredData.map(
                  (item: any) => item.count
                ),
                backgroundColor: backgroundColor,
                hoverBackgroundColor: backgroundColor,
                barThickness: 10,
                borderRadius: 2,
              },
            ],
          };
          this.horizontalBarOptions = {
            indexAxis: "y",
            plugins: {
              legend: {
                display: false,
                color: "#a1a1aa",
                font: {
                  size: "9",
                },
              },
            },
            scales: {
              x: {
                ticks: {
                  color: "#a1a1aa",
                  font: {
                    size: "9",
                  },
                  grid: {
                    color: "#a1a1aa",
                  },
                },
              },
              y: {
                ticks: {
                  color: "#a1a1aa",
                  font: {
                    size: "9",
                  },
                  grid: {
                    color: "#a1a1aa",
                  },
                },
              },
            },
          };
          this.loaderService.hide();
        },
        (err: any) => {
          this.loaderService.hide();
          this.hardwarePrivilegesRequiredData = [];
          this.hardwarePrivilegesRequiredDetails = {
            labels: [],
            datasets: [
              {
                data: [],
                backgroundColor: [],
                hoverBackgroundColor: [],
                barThickness: 0,
                borderRadius: 0,
              },
            ],
          };
        }
      );
  }

  hardwarePrivilegesRequired(index: number) {
    let data = this.hardwarePrivilegesRequiredData[index].key;
    this.type = "privileges";
    this.pathParam = data;
    this.updateBreadCrumb({
      label: "Hardware Privileges",
      command: () => this.changeDisplay("privileges"),
    });
    this.showList = true;
    this.chartType = "pie";
    this.chartDetails = this.hardwarePrivilegesRequiredDetails;
    this.parameterData = this.hardwarePrivilegesRequiredData;
  }


  onTabChange($event: any) {
    this.showList = false;
    this.showDetails = false;
    this.items = [];
  }

  changeDisplay(show: string) {
    if (show === "dashboard") {
      this.showList = false;
      this.getenvironmentscore();
      this.items = [];
    } else {
      if (this.showDetails) {
        this.items.pop();
        this.showDetails = false;
      }
    }
  }

  changeDetail(event: boolean) {
    this.showDetails = event;
    if (event) {
      this.items = [...this.items, { label: "Asset Details" }];
    }
  }

  hideAssetList() {
    this.showList = false;
  }

  hideImpactList() {
    this.impactList = false;
  }

  updateBreadCrumb(item: MenuItem) {
    this.items = [
      {
        label: "Dashboard",
        command: () => this.changeDisplay("dashboard"),
      },
      item,
    ];
  }

  getPercentage(value: number): string {
    const total = this.Hpl1 + this.Hpl2 + this.Hpl3;
    const temp = total > 0 ? `${(value / total) * 100}%` : "0%";

    return total > 0 ? `${(value / total) * 100}%` : "0%";
  }

  getMerticDetails(): void {
    this.loaderService.show();
    this.metricData = {
      labels: [
        "Hardware : " + this.CIAhardware,
        "Data : " + this.CIAdata,
        "Software : " + this.CIAsoftware,
        "Human Resource : " + this.CIAHumanres,
        "Database : " + this.CIAdatabase,
        "API : " + this.CIAapi,
      ],
      datasets: [
        {
          data: [
            this.CIAhardware,
            this.CIAdata,
            this.CIAsoftware,
            this.CIAHumanres,
            this.CIAdatabase,
            this.CIAapi,
          ],
          backgroundColor: [
            "#ffc40c",
            "rgba(54, 162, 235, 0.6)",
            "rgba(255, 206, 86, 0.6)",
            "rgba(75, 192, 192, 0.6)",
            "rgba(153, 102, 255, 0.6)",
            "rgba(255, 159, 64, 0.6)",
            "rgba(255, 99, 132, 0.6)",
          ],
          hoverBackgroundColor: [
            "#ffc40c",
            "rgba(54, 162, 235, 0.6)",
            "rgba(255, 206, 86, 0.6)",
            "rgba(75, 192, 192, 0.6)",
            "rgba(153, 102, 255, 0.6)",
            "rgba(255, 159, 64, 0.6)",
            "rgba(255, 99, 132, 0.6)",
          ],

          borderColor: getComputedStyle(
            document.documentElement
          ).getPropertyValue("--yellow-400"),
          fill: false,
          tension: 0.4,
        },
      ],
    };
    this.loaderService.hide();
  }

  CIAHardware() {
    this.commonService
      .commonApiMethod('assetUrl', "GET", "ciaHardwareValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAhardware = response.result;
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAhardware = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  CIAData() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "ciaDataValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAdata = response.result;
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAdata = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  CIASoftware() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "ciaSoftwareValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAsoftware = response.result;
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAsoftware = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  CIAHumanRes() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "ciaHumanResourcesValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAHumanres = response.result;
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAHumanres = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  CIADatabase() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "ciaDatabaseValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAdatabase = response.result;
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAdatabase = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  CIAApi() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "ciaApiValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAapi = response.result;
          this.getMerticDetails();
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAapi = 0;
          this.getMerticDetails();
          this.loaderService.hide();
        }
      );
  }

  CIAglobal() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "globalCiaScore", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.CIAGlobal = response.payload.score;
          this.loaderService.hide();
        },
        (err: any) => {
          this.CIAGlobal = 0;
          this.loaderService.hide();
        }
      );
  }

  RiskImpact() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "riskImpact", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.Riskimpact = response.result?.riskImpact;
          this.loaderService.hide();
        },
        (err: any) => {
          this.Riskimpact = 0;
          this.loaderService.hide();
        }
      );
  }

  HardwareConfidentiality() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "hardwareConfidentialityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.hardwareConfidentiality = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.hardwareConfidentiality = 0;
          this.loaderService.hide();
        }
      );
  }

  SoftwareConfidentiality() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "softwareConfidentialityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.softwareConfidentiality = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.softwareConfidentiality = 0;
          this.loaderService.hide();
        }
      );
  }

  ApiConfidentiality() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "apiConfidentialityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.apiConfidentiality = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.apiConfidentiality = 0;
          this.loaderService.hide();
        }
      );
  }

  HumanresConfidentiality() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "humanResourceConfidentialityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.humanresConfidentiality = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.humanresConfidentiality = 0;
          this.loaderService.hide();
        }
      );
  }

  DatabaseConfidentiality() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "databaseConfidentialityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.databaseConfidentiality = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.databaseConfidentiality = 0;
          this.loaderService.hide();
        }
      );
  }

  DataConfidentiality() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "dataConfidentialityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.dataConfidentiality = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.dataConfidentiality = 0;
          this.loaderService.hide();
        }
      );
  }

  HardwareAvailability() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "harwadwareAvailabilityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.hardwareAvailability = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.hardwareAvailability = 0;
          this.loaderService.hide();
        }
      );
  }

  SoftwareAvailability() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "softwareAvailabilityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.softwareAvailability = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.softwareAvailability = 0;
          this.loaderService.hide();
        }
      );
  }

  ApiAvailability() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "apiAvailabilityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.apiAvailability = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.apiAvailability = 0;
          this.loaderService.hide();
        }
      );
  }

  HumanresAvailability() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "humanResourceAvailabilityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.humanresAvailability = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.humanresAvailability = 0;
          this.loaderService.hide();
        }
      );
  }

  DatabaseAvailability() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "databaseAvailabilityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.databaseAvailability = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.databaseAvailability = 0;
          this.loaderService.hide();
        }
      );
  }

  DataAvailability() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "dataAvailabilityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.dataAvailability = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.dataAvailability = 0;
          this.loaderService.hide();
        }
      );
  }

  HardwareIntegrity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "hardwareIntegrityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.hardwareIntegrity = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.hardwareIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  SoftwareIntegrity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "softwareIntegrityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.softwareIntegrity = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.softwareIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  ApiIntegrity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "apiIntegrityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.apiIntegrity = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.apiIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  HumanresIntegrity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "humanResourceIntegrityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.humanresIntegrity = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.humanresIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  DatabaseIntegrity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "databaseIntegrityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.databaseIntegrity = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.databaseIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  DataIntegrity() {
    this.loaderService.show();
    this.commonService
      .commonApiMethod('assetUrl', "GET", "dataIntegrityValue", {
        zoneId: this.zoneId,
        scannerId: this.scannerId,
      })
      .subscribe(
        (response: any) => {
          this.dataIntegrity = response.result;
          this.loaderService.hide();
        },
        (err: any) => {
          this.dataIntegrity = 0;
          this.loaderService.hide();
        }
      );
  }

  hardwareconfidentiality(event: any) {
    let data = this.hardwareConfidentiality;
    this.type = "hardware-confidentiality";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.hardwareConfidentiality;
  }

  hardwareintegrity(event: any) {
    let data = this.hardwareIntegrity;
    this.type = "hardware-integrity";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.hardwareIntegrity;
  }

  hardwareavailability(event: any) {
    let data = this.hardwareAvailability;
    this.type = "hardware-availability";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.hardwareAvailability;
  }

  softwareconfidentiality(event: any) {
    let data = this.softwareConfidentiality;
    this.type = "software-confidentiality";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.softwareConfidentiality;
  }

  softwareintegrity(event: any) {
    let data = this.softwareIntegrity;
    this.type = "software-integrity";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.softwareIntegrity;
  }

  softwareavailability(event: any) {
    let data = this.softwareAvailability;
    this.type = "software-availability";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.softwareAvailability;
  }

  dataconfidentiality(event: any) {
    let data = this.dataConfidentiality;
    this.type = "data-confidentiality";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.dataConfidentiality;
  }

  dataintegrity(event: any) {
    let data = this.dataIntegrity;
    this.type = "data-integrity";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.dataIntegrity;
  }

  dataavailability(event: any) {
    let data = this.dataAvailability;
    this.type = "data-availability";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.dataAvailability;
  }

  databaseconfidentiality(event: any) {
    let data = this.databaseConfidentiality;
    this.type = "database-confidentiality";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.databaseConfidentiality;
  }

  databaseintegrity(event: any) {
    let data = this.databaseIntegrity;
    this.type = "database-integrity";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.databaseIntegrity;
  }

  databaseavailability(event: any) {
    let data = this.databaseAvailability;
    this.type = "database-availability";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.databaseAvailability;
  }

  apiconfidentiality(event: any) {
    let data = this.apiConfidentiality;
    this.type = "api-confidentiality";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.apiConfidentiality;
  }

  apiintegrity(event: any) {
    let data = this.apiIntegrity;
    this.type = "api-integrity";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.apiIntegrity;
  }

  apiavailability(event: any) {
    let data = this.apiAvailability;
    this.type = "api-availability";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.apiAvailability;
  }

  humanresourceconfidentiality(event: any) {
    let data = this.humanresConfidentiality;
    this.type = "humanresource-confidentiality";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.humanresConfidentiality;
  }

  humanresourceintegrity(event: any) {
    let data = this.humanresIntegrity;
    this.type = "humanresource-integrity";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.humanresIntegrity;
  }

  humanresourceavailability(event: any) {
    let data = this.humanresAvailability;
    this.type = "humanresource-availability";
    this.pathParam = data;
    this.impactList = true;
    this.parameterData = this.humanresAvailability;
  }

  downloadPDF() {
    this.messageService.add({
      key: "downloadToast",
      severity: "info",
      summary: "Downloading...",
      detail: "Your download is in progress.",
      sticky: true,
    });

    this.commonService
      .downloadPDF("AssetRisk")
      .then(() => {
        this.messageService.clear("downloadToast");
        this.messageService.add({
          key: "downloadToast",
          severity: "success",
          summary: "Download Complete",
          detail: "Your PDF has been downloaded successfully.",
          life: 3000,
        });
      })
      .catch((error) => {
        this.messageService.clear("downloadToast");
        this.messageService.add({
          key: "downloadToast",
          severity: "error",
          summary: "Download Failed",
          detail: "An error occurred while downloading the PDF.",
          life: 3000,
        });
      });
  }
  mapDataToChart(): void {
    const totalCount = this.hardwareComplexityData.reduce(
      (sum: any, item: any) => sum + item.count,
      0
    );

    this.chartData = this.hardwareComplexityData.map(
      (data: any, index: any) => ({
        name: this.legends[index]?.name,
        value: data.count,
        width: ((data.count / totalCount) * 100).toFixed(2),
        color: this.legends[index]?.color,
      })
    );
  }

  getCircleColor(value: number): string {
    if (value < 20) return "status-blue";
    else if (value < 40) return "status-green";
    else if (value < 60) return "status-yellow";
    else if (value < 80) return "status-orange";
    else return "status-red";
  }

  ngOnDestroy(): void {
    this._subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
