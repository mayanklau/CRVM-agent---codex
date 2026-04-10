import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import * as d3 from 'd3';

interface TreeData {
  name: string;
  score?: number;
  children?: TreeData[];
  linkText?: string;
  linkColor?: string;
}

@Component({
  selector: 'app-cytwin-calculator',
  templateUrl: './cytwin-calculator.component.html',
  styleUrls: ['./cytwin-calculator.component.scss'],
})
export class CytwinCalculatorComponent implements OnInit, AfterViewInit {
  @ViewChild('chartContainer') private chartContainer!: ElementRef;
  @ViewChild('cytwinContainer') private cytwinContainer!: ElementRef;
  private svg: any;
  private g: any;
  private svgCytwin: any;
  private gCytwin: any;
  private treeLayout = d3.tree<TreeData>().nodeSize([100, 200]);
  private data: TreeData = {
    name: 'Root',
    children: [
      { name: 'Tenable Score', children: [] },
      { name: 'CIA', children: [] },
    ],
  };
  private root!: d3.HierarchyPointNode<TreeData>;

  constructor() {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initializeMindmap();
  }

  private initializeMindmap(): void {
    const element = this.chartContainer.nativeElement;
    this.svg = d3
      .select(element)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '700');

    this.g = this.svg.append('g').attr('transform', 'translate(100, 100)');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        this.g.attr('transform', event.transform);
      });

    this.svg.call(zoom);

    this.root = this.treeLayout(
      d3.hierarchy<TreeData>(this.data) as d3.HierarchyPointNode<TreeData>
    );
    this.updateTree();
  }

  private updateTree(): void {
    this.root = this.treeLayout(
      d3.hierarchy<TreeData>(this.data) as d3.HierarchyPointNode<TreeData>
    );
    this.update();
  }

  private update(): void {
    const nodes = this.root.descendants();
    const links = this.root.links();

    this.g.selectAll('.node').remove();
    this.g.selectAll('.link').remove();
    this.g.selectAll('.link-label').remove();

    // Create links
    this.g
      .selectAll('.link')
      .data(links)
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr(
        'd',
        d3
          .linkHorizontal<
            d3.HierarchyPointLink<TreeData>,
            d3.HierarchyPointNode<TreeData>
          >()
          .x((d: d3.HierarchyPointNode<TreeData>) => d.y)
          .y((d: d3.HierarchyPointNode<TreeData>) => d.x)
      )
      .style('stroke', (d: d3.HierarchyPointLink<TreeData>) => {
        return (
          d.source.data.linkColor ||
          d.target.data.linkColor ||
          this.getNodeColor(d.target.data.name)
        );
      })
      .style('stroke-width', '1.5px')
      .style('fill', 'none');

    // Add link labels
    this.g
      .selectAll('.link-label')
      .data(links)
      .enter()
      .append('text')
      .attr('class', 'link-label')
      .attr('dy', -5)
      .attr('transform', (d: d3.HierarchyPointLink<TreeData>) => {
        const midX = (d.source.x + d.target.x) / 2;
        const midY = (d.source.y + d.target.y) / 2;
        return `translate(${midY},${midX})`;
      })
      .attr('text-anchor', 'middle')
      .text((d: d3.HierarchyPointLink<TreeData>) => d.source.data.linkText)
      .style('fill', 'goldenrod')
      .style('font-size', '14px');

    // Create nodes
    const node = this.g
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr(
        'transform',
        (d: d3.HierarchyPointNode<TreeData>) => `translate(${d.y},${d.x})`
      )
      .on('click', (event: MouseEvent, d: d3.HierarchyPointNode<TreeData>) =>
        this.onNodeClick(d)
      );

    node
      .append('circle')
      .attr('r', 10)
      .style('fill', (d: d3.HierarchyPointNode<TreeData>) =>
        this.getNodeColor(d.data.name)
      )
      .style('stroke', 'goldenrod')
      .style('stroke-width', '3px');

    node
      .append('text')
      .attr('dy', '1.2em')
      .attr('x', (d: d3.HierarchyPointNode<TreeData>) =>
        d.children ? -13 : 13
      )
      .style('text-anchor', (d: d3.HierarchyPointNode<TreeData>) =>
        d.children ? 'end' : 'start'
      )
      .text((d: d3.HierarchyPointNode<TreeData>) =>
        this.getDisplayName(d.data.name)
      )
      .style('fill', 'goldenrod')
      .style('font-size', '14px');
  }

  private onNodeClick(d: d3.HierarchyPointNode<TreeData>): void {
    console.log(`Clicked on node: ${d.data.name}`);

    if (d.data.name === 'Tenable Score') {
      const score = prompt(`Enter score for ${d.data.name}:`);
      if (score !== null) {
        d.data.score = parseFloat(score);
        d.data.linkText = score;
        console.log(`Score for Tenable Score: ${d.data.score}`);
        this.addNextNode(d, 'OWASP Top 10', []);
      }
    } else if (d.data.name === 'OWASP Top 10') {
      this.handleOwaspTop10Input(d);
    } else if (d.parent && d.parent.data.name === 'OWASP Top 10') {
      this.assignScoreAndProceed(d, 'EPSS', [
        { name: 'Critical' },
        { name: 'High' },
        { name: 'Medium' },
        { name: 'Low' },
      ]);
    } else if (d.parent && d.parent.data.name === 'EPSS') {
      this.assignScoreAndProceed(d, 'KEV', [{ name: 'Yes' }, { name: 'No' }]);
    } else if (d.parent && d.parent.data.name === 'KEV') {
      this.handleYesNoClick(d, 'Ransomware', [{ name: 'Yes' }, { name: 'No' }]);
    } else if (d.parent && d.parent.data.name === 'Ransomware') {
      this.handleYesNoClick(d, 'Is Exploit Available?', [
        { name: 'Yes' },
        { name: 'No' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Is Exploit Available?') {
      this.handleYesNoClick(d, 'CWE', [{ name: 'Yes' }, { name: 'No' }]);
    } else if (d.parent && d.parent.data.name === 'CWE') {
      this.handleYesNoClick(d, 'Vulnerability', [], true);
    } else if (d.data.name === 'CIA') {
      this.addNextNode(d, 'CIA Value', [
        { name: 'High' },
        { name: 'Medium' },
        { name: 'Low' },
      ]);
    } else if (d.parent && d.parent.data.name === 'CIA Value') {
      this.assignCiaScore(d, 'Asset Reachability', [
        { name: 'Internet' },
        { name: 'Intranet' },
        { name: 'Adjacent' },
        { name: 'Physical' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Asset Reachability') {
      this.assignReachabilityScore(d, 'Asset Weight', [
        { name: 'Critical' },
        { name: 'High' },
        { name: 'Medium' },
        { name: 'Low' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Asset Weight') {
      this.assignAssetScore(d, 'Asset Criticality', [
        { name: 'Critical' },
        { name: 'High' },
        { name: 'Medium' },
        { name: 'Low' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Asset Criticality') {
      this.assignAssetScore(d, 'Threat', [
        { name: 'Critical' },
        { name: 'High' },
        { name: 'Medium' },
        { name: 'Low' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Threat') {
      this.assignAssetScore(d, 'Compensatory Control', [
        { name: 'Internet Exposed' },
        { name: 'Firewall' },
        { name: 'AV/ED/XDR' },
        { name: 'Microsegment' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Compensatory Control') {
      this.assignControlScore(d, 'Probability of Occurrence', [
        { name: 'Frequent' },
        { name: 'Regular' },
        { name: 'Periodic' },
        { name: 'Rare/Never happened' },
      ]);
    } else if (d.parent && d.parent.data.name === 'Probability of Occurrence') {
      this.assignProbabilityScore(d, 'Final', [], true);
    }
  }

  private handleOwaspTop10Input(d: d3.HierarchyPointNode<TreeData>): void {
    let score: number | null = null;
    while (
      score === null ||
      isNaN(score) ||
      score < 0 ||
      score > 10 ||
      !Number.isInteger(score) // Ensure only whole numbers are accepted
    ) {
      const input = prompt(
        'Enter a whole number value between 0 and 10 for OWASP Top 10:'
      );
      if (input !== null) {
        score = parseInt(input, 10);
      }
    }

    if (score !== null) {
      d.data.score = score;
      d.data.linkText = score.toString();

      let linkColor: string;
      if (score >= 7 && score <= 10) {
        linkColor = '#FF6347'; // Red for Critical
      } else if (score >= 5 && score < 7) {
        linkColor = '#FF8C00'; // Orange for High
      } else if (score > 0 && score < 5) {
        linkColor = '#FFD700'; // Yellow for Medium
      } else {
        linkColor = '#32CD32'; // Green for Low
      }

      d.parent!.data.linkColor = linkColor; // Update the link color

      console.log(`Score for OWASP Top 10: ${d.data.score}`);
      this.addNextNode(d, 'EPSS', [
        { name: 'Critical' },
        { name: 'High' },
        { name: 'Medium' },
        { name: 'Low' },
      ]);
    }
  }

  private assignScore(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    let score: number;
    let linkColor: string;

    switch (d.data.name) {
      case 'Critical':
        score = 10;
        linkColor = '#FF6347'; // Red
        break;
      case 'High':
        score = 9; // Corrected from 7 to 9 for EPSS
        linkColor = '#FF8C00'; // Orange
        break;
      case 'Medium':
        score = 7;
        linkColor = '#FFD700'; // Yellow
        break;
      case 'Low':
        score = 4; // Corrected from 7 to 4 for EPSS
        linkColor = '#32CD32'; // Green
        break;
      default:
        console.log(`Unrecognized node: ${d.data.name}`);
        return;
    }

    // Log the selected node's name and score
    console.log(`Selected node: ${d.data.name}, Assigned Score: ${score}`);

    d.data.score = score; // Correctly assign the score to the current node

    // **Ensure parent node (e.g., EPSS) gets the child's score**
    if (d.parent) {
      d.parent.data.score = score; // Assign the score to the parent node (e.g., EPSS)
    }

    d.parent!.data.linkText = d.data.name;
    d.parent!.children = [d];
    d.parent!.data.linkColor = linkColor; // Update the link color

    // Log the parent's updated score and link color
    console.log(
      `Parent node: ${d.parent!.data.name}, Link Text: ${
        d.parent!.data.linkText
      }, Link Color: ${linkColor}`
    );

    if (isFinal) {
      this.showFinalScoreNode(d.parent!, 'Vulnerability');
    } else {
      this.addNextNode(d.parent!, nextNodeName, children);
    }
  }

  private assignAssetScore(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    let score: number;
    let linkColor: string;
    switch (d.data.name) {
      case 'Critical':
        score = 10;
        linkColor = '#FF6347'; // Red
        break;
      case 'High':
        score = 7.5;
        linkColor = '#FF8C00'; // Orange
        break;
      case 'Medium':
        score = 5;
        linkColor = '#FFD700'; // Yellow
        break;
      case 'Low':
        score = 2.5;
        linkColor = '#32CD32'; // Green
        break;
      default:
        return;
    }
    d.data.score = score; // Correctly assign the score to the current node
    if (d.parent) {
      d.parent.data.score = score; // Propagate the score up to the parent node
      console.log(
        `Assigned score ${score} to parent node: ${d.parent.data.name}`
      );
    }
    d.parent!.data.linkText = d.data.name;
    d.parent!.children = [d];
    d.parent!.data.linkColor = linkColor; // Update the link color
    console.log(`Selected: ${d.data.name}, Score: ${score}`);
    if (isFinal) {
      this.showFinalScoreNodeEnv(d.parent!); // Call environmental scoring method
    } else {
      this.addNextNode(d.parent!, nextNodeName, children);
    }
  }
  private assignReachabilityScore(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    let score: number;
    let linkColor: string;
    switch (d.data.name) {
      case 'Internet':
        score = 10;
        linkColor = '#FF6347'; // Red
        break;
      case 'Intranet':
        score = 7.5;
        linkColor = '#FF8C00'; // Orange
        break;
      case 'Adjacent':
        score = 5;
        linkColor = '#FFD700'; // Yellow
        break;
      case 'Physical':
        score = 2.5;
        linkColor = '#32CD32'; // Green
        break;
      default:
        return;
    }
    d.data.score = score;
    if (d.parent) {
      d.parent.data.score = score; // Propagate the score up to the parent node
      console.log(
        `Assigned score ${score} to parent node: ${d.parent.data.name}`
      );
    }
    d.parent!.data.linkText = d.data.name;
    d.parent!.children = [d];
    d.parent!.data.linkColor = linkColor;
    console.log(`Selected: ${d.data.name}, Score: ${score}`);
    if (isFinal) {
      this.showFinalScoreNodeEnv(d.parent!); // Call environmental scoring method
    } else {
      this.addNextNode(d.parent!, nextNodeName, children);
    }
    this.updateTree(); // Ensure the tree gets updated immediately after assigning the score
  }
  private assignControlScore(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    let score: number;
    let linkColor: string;
    switch (d.data.name) {
      case 'Internet Exposed':
        score = 10;
        linkColor = '#FF6347'; // Red
        break;
      case 'Firewall':
        score = 7.5;
        linkColor = '#FF8C00'; // Orange
        break;
      case 'AV/ED/XDR':
        score = 5;
        linkColor = '#FFD700'; // Yellow
        break;
      case 'Microsegment':
        score = 2.5;
        linkColor = '#32CD32'; // Green
        break;
      default:
        return;
    }
    d.data.score = score;
    if (d.parent) {
      d.parent.data.score = score; // Propagate the score up to the parent node
      console.log(
        `Assigned score ${score} to parent node: ${d.parent.data.name}`
      );
    }
    d.parent!.data.linkText = d.data.name;
    d.parent!.children = [d];
    d.parent!.data.linkColor = linkColor;
    console.log(`Selected: ${d.data.name}, Score: ${score}`);
    if (isFinal) {
      this.showFinalScoreNodeEnv(d.parent!); // Call environmental scoring method
    } else {
      this.addNextNode(d.parent!, nextNodeName, children);
    }
    this.updateTree(); // Ensure the tree gets updated immediately after assigning the score
  }
  private assignProbabilityScore(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    let score: number;
    let linkColor: string;
    switch (d.data.name) {
      case 'Frequent':
        score = 10;
        linkColor = '#FF6347'; // Red
        break;
      case 'Regular':
        score = 7.5;
        linkColor = '#FF8C00'; // Orange
        break;
      case 'Periodic':
        score = 5;
        linkColor = '#FFD700'; // Yellow
        break;
      case 'Rare/Never happened':
        score = 2.5;
        linkColor = '#32CD32'; // Green
        break;
      default:
        return;
    }
    d.data.score = score; // Assign score to the current node
    if (d.parent) {
      d.parent.data.score = score; // Ensure the parent node also receives the score
    }
    d.parent!.data.linkText = d.data.name;
    d.parent!.children = [d];
    d.parent!.data.linkColor = linkColor; // Update the link color
    console.log(`Selected: ${d.data.name}, Score: ${score}`);

    if (isFinal) {
      console.log(
        `Final node: ${d.parent!.data.name}, Score: ${d.parent!.data.score}`
      );
      this.showFinalScoreNodeEnv(d.parent!); // Call environmental scoring method
    } else {
      this.addNextNode(d.parent!, nextNodeName, children);
    }
    this.updateTree(); // Update the tree to reflect changes
  }
  private assignCiaScore(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    let score: number;
    let linkColor: string;
    switch (d.data.name) {
      case 'High':
        score = 10;
        linkColor = '#FF6347'; // Red
        break;
      case 'Medium':
        score = 6;
        linkColor = '#FFD700'; // Yellow
        break;
      case 'Low':
        score = 2;
        linkColor = '#32CD32'; // Green
        break;
      default:
        return;
    }
    d.data.score = score; // Assign score to the current node
    if (d.parent) {
      d.parent.data.score = score; // Ensure the parent node also receives the score
      console.log(
        `Assigned score ${score} to parent node: ${d.parent.data.name}`
      );
    }
    d.parent!.data.linkText = d.data.name;
    d.parent!.children = [d];
    d.parent!.data.linkColor = linkColor; // Update the link color
    console.log(`Selected: ${d.data.name}, Score: ${score}`);

    if (isFinal) {
      this.showFinalScoreNodeEnv(d.parent!); // Call environmental scoring method
    } else {
      this.addNextNode(d.parent!, nextNodeName, children);
    }
    this.updateTree(); // Ensure the tree gets updated immediately after assigning the score
  }
  private assignScoreAndProceed(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[]
  ): void {
    this.assignScore(d, nextNodeName, children);
    this.updateTree(); // Ensure the tree gets updated immediately after assigning the score
  }

  private handleYesNoClick(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[],
    isFinal: boolean = false
  ): void {
    console.log(
      `Selected: ${d.data.name}, updating score and moving to ${nextNodeName}`
    );
    if (d.parent) {
      d.data.score = d.data.name === 'Yes' ? 10 : 0; // Assign score to current node
      d.parent.data.score = d.data.score; // Update the parent score correctly
      d.parent.data.linkText = d.data.name;
      d.parent.data.linkColor = this.getNodeColor(d.data.name); // Set link color
      d.parent.children = [d]; // Only keep the selected child
      console.log(`Updated parent score: ${d.parent.data.score}`);
      if (isFinal) {
        this.showFinalScoreNode(d.parent, 'Vulnerability');
      } else {
        this.addNextNode(d.parent, nextNodeName, children);
      }
    }
  }

  private addNextNode(
    d: d3.HierarchyPointNode<TreeData>,
    nextNodeName: string,
    children: TreeData[]
  ): void {
    console.log(`Adding next node: ${nextNodeName}`);
    if (nextNodeName) {
      d.data.children = [{ name: nextNodeName, children }];
    }
    this.updateTree();
  }

  private showFinalScoreNode(
    d: d3.HierarchyPointNode<TreeData>,
    type: string
  ): void {
    console.log('Calculating final score...');
    this.calculateFinalScore();
    const finalScoreNode: TreeData = {
      name: `Vulnerability Discovery Scoring: ${this.data.children![0].score!.toFixed(
        2
      )}`,
    };
    d.data.children = [finalScoreNode];
    this.updateTree();
  }

  private showFinalScoreNodeEnv(d: d3.HierarchyPointNode<TreeData>): void {
    console.log('Calculating final environmental score...');
    this.calculateFinalScoreEnv();

    // Handle case where score might be undefined
    const finalScore = this.data.children![1].score;
    const finalScoreText =
      finalScore !== undefined ? finalScore.toFixed(2) : '0.00';

    const finalScoreNode: TreeData = {
      name: `Environmental Scoring: ${finalScoreText}`, // Ensure correct label
    };
    d.data.children = [finalScoreNode];
    this.updateTree();
  }

  // private calculateFinalScore(): void {
  //   const vulnerabilityNodes = this.root.descendants().filter(
  //     (node) =>
  //       node.data.name === 'Tenable Score' || // Include Tenable Score itself
  //       node
  //         .ancestors()
  //         .some((ancestor) => ancestor.data.name === 'Tenable Score')
  //   );

  //   const validNodes = vulnerabilityNodes.filter(
  //     (node) => node.data.score !== undefined
  //   );

  //   if (validNodes.length > 0) {
  //     const totalScore = validNodes.reduce(
  //       (sum, node) => sum + (node.data.score || 0),
  //       0
  //     );
  //     const averageScore = totalScore / validNodes.length;
  //     this.data.children![0].score = parseFloat(averageScore.toFixed(2));
  //     console.log(`Vulnerability Score: ${this.data.children![0].score}`);
  //   } else {
  //     console.log('No valid nodes for Vulnerability Score calculation.');
  //   }
  // }

  // private calculateFinalScore(): void {
  //   const relevantNodes = this.root
  //     .descendants()
  //     .filter((node) =>
  //       [
  //         'Tenable Score',
  //         'OWASP Top 10',
  //         'EPSS',
  //         'KEV',
  //         'Ransomware',
  //         'Is Exploit Available?',
  //         'CWE',
  //       ].includes(node.data.name)
  //     );

  //   const validNodes = relevantNodes.filter(
  //     (node) => node.data.score !== undefined
  //   );

  //   if (validNodes.length > 0) {
  //     const totalScore = validNodes.reduce(
  //       (sum, node) => sum + (node.data.score || 0),
  //       0
  //     );
  //     const averageScore = totalScore / validNodes.length;
  //     this.data.children![0].score = parseFloat(averageScore.toFixed(2));
  //     console.log(`Vulnerability Score: ${this.data.children![0].score}`);
  //   } else {
  //     console.log('No valid nodes for Vulnerability Score calculation.');
  //   }
  // }

  private calculateFinalScore(): void {
    const relevantNodes = this.root
      .descendants()
      .filter((node) =>
        [
          'Tenable Score',
          'OWASP Top 10',
          'EPSS',
          'KEV',
          'Ransomware',
          'Is Exploit Available?',
          'CWE',
        ].includes(node.data.name)
      );

    console.log('Relevant Nodes for Vulnerability Score:', relevantNodes);

    const validNodes = relevantNodes.filter(
      (node) => node.data.score !== undefined
    );

    // **Add logs to ensure that scores are being properly recognized**
    validNodes.forEach((node) =>
      console.log(`Valid node: ${node.data.name}, Score: ${node.data.score}`)
    );

    console.log('Valid Nodes for Vulnerability Score:', validNodes);

    if (validNodes.length > 0) {
      const totalScore = validNodes.reduce(
        (sum, node) => sum + node.data.score!,
        0
      );
      const averageScore = totalScore / validNodes.length;
      this.data.children![0].score = parseFloat(averageScore.toFixed(2));
      console.log(`Vulnerability Score: ${this.data.children![0].score}`);
    } else {
      console.log('No valid nodes for Vulnerability Score calculation.');
    }
  }

  // private calculateFinalScoreEnv(): void {
  //   const environmentalNodes = this.root.descendants().filter(
  //     (node) =>
  //       node.ancestors().some((ancestor) => ancestor.data.name === 'CIA') &&
  //       !node.children?.length // Ensure only leaf nodes are counted
  //   );

  //   const validNodes = environmentalNodes.filter(
  //     (node) => node.data.score !== undefined
  //   );

  //   if (validNodes.length > 0) {
  //     const totalScore = validNodes.reduce(
  //       (sum, node) => sum + (node.data.score || 0),
  //       0
  //     );
  //     const averageScore = totalScore / validNodes.length;
  //     this.data.children![1].score = parseFloat(averageScore.toFixed(2));
  //     console.log(`Environmental Score: ${this.data.children![1].score}`);
  //   } else {
  //     console.log('No valid nodes for Environmental Score calculation.');
  //   }
  // }

  private calculateFinalScoreEnv(): void {
    const relevantNodes = this.root
      .descendants()
      .filter((node) =>
        [
          'CIA Value',
          'Asset Reachability',
          'Asset Weight',
          'Asset Criticality',
          'Threat',
          'Compensatory Control',
          'Probability of Occurrence',
        ].includes(node.data.name)
      );

    console.log('Relevant Nodes for Environmental Score:', relevantNodes);

    const validNodes = relevantNodes.filter(
      (node) => node.data.score !== undefined && !isNaN(node.data.score)
    );

    // Log the valid nodes being considered for environmental score calculation
    validNodes.forEach((node) =>
      console.log(
        `Valid node for Environmental Score: ${node.data.name}, Score: ${node.data.score}`
      )
    );

    if (validNodes.length > 0) {
      const totalScore = validNodes.reduce(
        (sum, node) => sum + node.data.score!,
        0
      );
      const averageScore = totalScore / validNodes.length;
      this.data.children![1].score = parseFloat(averageScore.toFixed(2));
      console.log(`Environmental Score: ${this.data.children![1].score}`);
    } else {
      console.log('No valid nodes for Environmental Score calculation.');
    }
  }

  calculateCytwinScore(): void {
    const vulnerabilityScore = this.data.children![0].score || 0;
    const environmentalScore = this.data.children![1].score || 0;
    const cytwinScore = (vulnerabilityScore + environmentalScore) / 2;

    const combinedData: TreeData = {
      name: `Cytwin Score: ${cytwinScore.toFixed(2)}`,
      children: [
        {
          name: `Vulnerability Discovery Scoring: ${vulnerabilityScore.toFixed(
            2
          )}`,
        },
        {
          name: `Environmental Scoring: ${environmentalScore.toFixed(2)}`,
        },
      ],
    };

    const rootSuper = d3.hierarchy<TreeData>(
      combinedData
    ) as d3.HierarchyPointNode<TreeData>;
    const treeLayoutSuper = d3.tree<TreeData>().nodeSize([100, 200]);
    const rootSuperLayout = treeLayoutSuper(rootSuper);

    this.displaySupergraph(rootSuperLayout, cytwinScore);
  }

  private displaySupergraph(
    root: d3.HierarchyPointNode<TreeData>,
    cytwinScore: number
  ): void {
    d3.select(this.cytwinContainer.nativeElement).selectAll('*').remove();
    this.svgCytwin = d3
      .select(this.cytwinContainer.nativeElement)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '400');

    this.gCytwin = this.svgCytwin
      .append('g')
      .attr('transform', 'translate(100, 100)');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        this.gCytwin.attr('transform', event.transform);
      });

    this.svgCytwin.call(zoom);

    const links = root.links();
    const nodes = root.descendants();

    this.gCytwin.selectAll('.link').remove();
    this.gCytwin.selectAll('.node').remove();
    this.gCytwin.selectAll('.link-label').remove();

    // Define arrow markers for the links
    this.svgCytwin
      .append('defs')
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 10)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10,0 L 0,5')
      .attr('fill', 'goldenrod')
      .style('stroke', 'none');

    // Create links with arrowheads and different colors
    this.gCytwin
      .selectAll('.link')
      .data(links)
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr(
        'd',
        d3
          .linkHorizontal<
            d3.HierarchyPointLink<TreeData>,
            d3.HierarchyPointNode<TreeData>
          >()
          .x((d: d3.HierarchyPointNode<TreeData>) => 300 - d.y)
          .y((d: d3.HierarchyPointNode<TreeData>) => d.x)
      )
      .style(
        'stroke',
        (d: d3.HierarchyPointLink<TreeData>) =>
          d.source.data.linkColor ||
          d.target.data.linkColor ||
          this.getNodeColor(d.target.data.name)
      )
      .style('stroke-width', '1.5px')
      .style('fill', 'none')
      .attr('marker-end', 'url(#arrowhead)');

    const customLinks = root.links().map((link) => {
      if (link.target.data.name === 'Cytwin Score') {
        return { source: link.source, target: link.target };
      }
      return link;
    });

    // Add link labels
    this.gCytwin
      .selectAll('.link-label')
      .data(customLinks)
      .enter()
      .append('text')
      .attr('class', 'link-label')
      .attr('dy', -5)
      .attr('transform', (d: d3.HierarchyPointLink<TreeData>) => {
        const midX = (d.source.x + d.target.x) / 2;
        const midY = (d.source.y + d.target.y) / 2;
        return `translate(${300 - midY},${midX})`;
      })
      .attr('text-anchor', 'middle')
      .text((d: d3.HierarchyPointLink<TreeData>) => d.source.data.linkText)
      .style('fill', 'goldenrod')
      .style('font-size', '14px');

    // Create nodes
    const node = this.gCytwin
      .selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr(
        'transform',
        (d: d3.HierarchyPointNode<TreeData>) => `translate(${300 - d.y},${d.x})`
      );

    node
      .append('circle')
      .attr('r', 10)
      .style('fill', (d: d3.HierarchyPointNode<TreeData>) =>
        this.getNodeColor(d.data.name)
      )
      .style('stroke', 'goldenrod')
      .style('stroke-width', '3px');

    node
      .append('text')
      .attr('dy', '0.35em')
      .attr('x', (d: d3.HierarchyPointNode<TreeData>) => {
        if (
          d.data.name === 'Cytwin Score' ||
          d.data.name.includes('Cytwin Score')
        ) {
          return 15;
        } else {
          return -15;
        }
      })
      .style('text-anchor', (d: d3.HierarchyPointNode<TreeData>) => {
        if (
          d.data.name === 'Cytwin Score' ||
          d.data.name.includes('Cytwin Score')
        ) {
          return 'start';
        } else {
          return 'end';
        }
      })
      .text((d: d3.HierarchyPointNode<TreeData>) => {
        if (
          d.data.name === 'Cytwin Score' ||
          d.data.name.includes('Cytwin Score')
        ) {
          return `Cytwin Score: ${cytwinScore.toFixed(2)}`;
        } else {
          return d.data.name;
        }
      })
      .style('fill', 'goldenrod')
      .style('font-size', '14px');

    // Scroll to the Cytwin graph container
    // this.scrollToCytwinGraph();
    setTimeout(() => {
      const container = this.cytwinContainer.nativeElement;
      console.log('cytwinContainer dimensions:', container.getBoundingClientRect());
    }, 500);
  }

  private scrollToCytwinGraph(): void {
    const element = this.cytwinContainer.nativeElement;
    element.scrollIntoView({ behavior: 'smooth' });
  }

  private getNodeColor(nodeName: string): string {
    switch (nodeName) {
      case 'Critical':
        return '#FF6347'; // Red
      case 'High':
        return '#FF8C00'; // Orange
      case 'Medium':
        return '#FFD700'; // Yellow
      case 'Low':
        return '#32CD32'; // Green
      case 'Yes':
        return '#FF6347'; // Red
      case 'No':
        return '#32CD32'; // Green
      case 'Internet':
        return '#FF6347'; // Red
      case 'Intranet':
        return '#FF8C00'; // Orange
      case 'Adjacent':
        return '#FFD700'; // Yellow
      case 'Physical':
        return '#32CD32'; // Green
      default:
        return '#FFCC00'; // Default color for parent nodes
    }
  }

  private getDisplayName(nodeName: string): string {
    if (nodeName.includes('(0)') || nodeName.includes('(10)')) {
      return nodeName.split(' ')[0]; // Remove the (0) or (10) from Yes/No labels
    }
    return nodeName;
  }
}
