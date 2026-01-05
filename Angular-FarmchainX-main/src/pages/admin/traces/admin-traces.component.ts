import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../services/data.service';

@Component({
  selector: 'app-admin-traces',
  templateUrl: './admin-traces.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class AdminTracesComponent {
  dataService = inject(DataService);
  allTraceRecords = this.dataService.traceRecords;
}
