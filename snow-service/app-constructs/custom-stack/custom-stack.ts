import * as cdk from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';

import { Construct } from 'constructs';
import { CloudwatchDashboard } from '../cloudwatch-dashboard/cloudwatch-dashboard';

export interface CustomStackProps extends cdk.StackProps {
  shared: {
    dashboardName: string;
    dashboardDescription: string;
  };
}

export class CustomStack extends cdk.Stack {
  private readonly dashboard: cloudwatch.Dashboard;
  public readonly widgets: cloudwatch.ConcreteWidget[] = [];
  private readonly createDashboard: boolean;

  constructor(scope: Construct, id: string, props?: CustomStackProps) {
    super(scope, id, props);

    const {
      shared: {
        dashboardName,
        dashboardDescription,
      }
    } = props as CustomStackProps;

    this.createDashboard =
      dashboardName && dashboardDescription ? true : false;

    // if dashboard properties have been added then create a dashboard
    if (this.createDashboard) {
      this.dashboard = new CloudwatchDashboard(this, id + 'Dashboard', {
        dashboardName,
        dashboardDescription,
      }).dashboard;
    }
  }

  public addWidget (widget: cloudwatch.ConcreteWidget): void {
    this.widgets.push(widget);
    if (this.createDashboard) {
      this.dashboard.addWidgets(widget);
    }
  }

  public addWidgets (widgets: cloudwatch.ConcreteWidget[]): void {
    this.widgets.push(...widgets);

    if (this.createDashboard) {
      this.dashboard.addWidgets(...widgets);
    }
  }

  public getWidgets (): cloudwatch.ConcreteWidget[] {
    return this.widgets;
  }

  public getDashboard (): cloudwatch.Dashboard {
    return this.dashboard;
  }
}
