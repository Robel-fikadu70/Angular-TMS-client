import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Course, CourseDetail, PagedResponse } from '../models/course.model';
import { map } from 'rxjs';

@Service()
export class CourseService {
    private http = inject(HttpClient);
    private baseUrl = "http://localhost:5237/api/v2/courses";

    getAll(page=1, pageSize=50){
        return this.http.get<PagedResponse<Course>>(this.baseUrl, {
            params: {page: page.toString(), pageSize: pageSize.toString()},
        })
        .pipe(
            map((p) => p.data));
    }

    getById(id: string){
        return this.http.get<CourseDetail>(`${this.baseUrl}/${id}`);
    }
}
