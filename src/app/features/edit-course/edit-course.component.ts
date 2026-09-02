import { CommonModule } from '@angular/common';
import { Component, inject, Input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../service/course.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-edit-course',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './edit-course.component.html',
  styleUrl: './edit-course.component.scss',
})
export class EditCourseComponent {
  private courseService = inject(CourseService);
  private router = inject(Router);


  courseTitle = signal('');
  Id = signal(null);
  isLoading = signal(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  onSubmit(): void {
    const courseId = Number(this.Id());
    if(!this.courseTitle().trim()){
      this.errorMessage.set('Please enter a valid course title.');
      return;
    }

    this.isLoading.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.courseService.updateCourse(courseId, {title: this.courseTitle()}).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.successMessage.set('Course updated successfully!');
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading.set(false);

        if(err.status === 403){
          this.errorMessage.set('Access Denied: you do not own this course.');
        }else if( err.status === 404 ){
          this.errorMessage.set('course not found.')
        }else {
          this.errorMessage.set('Failed to update course. Pls try again.')
        }
      }
    })
  }
}
