import { Component, inject, OnInit } from '@angular/core';
import { EnrollmentStore } from '../../store/enrollment.store';
import { EnrollmentStatus } from '../../models/enrollment.model';

@Component({
  selector: 'app-enrollment-list',
  standalone: true,
  imports: [],
  templateUrl: './enrollment-list.component.html',
  styleUrl: './enrollment-list.component.scss',
})
export class EnrollmentListComponent implements OnInit {
  store = inject(EnrollmentStore);

  EnrollmentStatus = EnrollmentStatus;

  ngOnInit() {
    this.store.loadEnrolments();
  }

  onApprove(id: number){
    this.store.updateEnrollmentStatus({id, status: EnrollmentStatus.Approved});
  }

  onReject(id: number){
    this.store.updateEnrollmentStatus({id, status: EnrollmentStatus.Rejected})
  }
}
