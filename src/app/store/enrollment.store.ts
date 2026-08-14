import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { setAllEntities, updateEntity, withEntities } from '@ngrx/signals/entities';
import { Enrollment, EnrollmentStatus } from '../models/enrollment.model';
import { computed, inject } from '@angular/core';
import { EnrollmentService } from '../service/enrollment.service';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, concatMap, EMPTY, pipe, switchMap, tap } from 'rxjs';
import { LiveSync } from '../service/live-sync';

export const EnrollmentStore = signalStore(
  { providedIn: 'root' },
  //withState adds simple properties alongside the entity collection
  withState({ isLoading: false, error: null as string | null }),

  //withEntities creates on O(1) ID-indexed dictionary for the enrollment collection.
  // Internally, it stores { ids: string[], entityMap: Record<string,Enrollment> }
  // so lookups and updates by ID are instant — no array scanning.

  withEntities<Enrollment>(),

  // withComputed creates read-only derived signals that update automatically.
  // pendingCount recalculates every time the entity collection changes.
  withComputed((store) => ({
    pendingCount: computed(
      () => store.entities().filter((e) => e.status === EnrollmentStatus.Pending).length,
    ),
  })),

  withMethods((store, api = inject(EnrollmentService), sync = inject(LiveSync)) => ({
    // Listens to SignalR live sync stream and updates store state automatically
    listenForLiveUpdates: rxMethod<void>(
      pipe(
        tap(() => sync.connect()),
        switchMap(() => sync.events$),
        tap((event) => {
          // Map the string sent from backend to your local Enum values
          let mappedStatus: EnrollmentStatus;

          if (event.status === 'Approved') {
            mappedStatus = EnrollmentStatus.Approved;
          } else if (event.status === 'Rejected') {
            mappedStatus = EnrollmentStatus.Rejected;
          } else {
            mappedStatus = EnrollmentStatus.Pending;
          }
          patchState(store, updateEntity({ id: event.id, changes: { status: mappedStatus } }));
        }),
      ),
    ),

    // Loading Data
    // Why concatMap here? Because concatMap processes one emission at a time
    // in strict order. If something triggers LoadEnrollments() twice quickly,
    //concatMap waits for the first HTTP response before starting the second.
    // switchMap would cancel the first request (data loss risk).
    //mergeMap would run both in parallel (race condition risk).
    loadEnrolments: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, error: null })),
        concatMap(() =>
          api.getEnrollments().pipe(
            tap((response) =>
              patchState(store, setAllEntities(response.items), { isLoading: false }),
            ),
            catchError((err) => {
              patchState(store, { isLoading: false, error: err.message });
              return EMPTY; // EMPTY completes silently so the rxMethod pipline survives
            }),
          ),
        ),
      ),
    ),

    //Optimistic Approve
    //Step 1: Instatntly flip the status to "Approved" in the store.
    // Every component reading from the stroe sees the change immediately.
    //Step 2: send the approval to the server.
    // Step 3: If the server rejects it, roll back the status to "Pending."

    updateEnrollmentStatus: rxMethod<{ id: number; status: EnrollmentStatus }>(
      pipe(
        concatMap(({ id, status }) =>
          api.updateStatus(id, status).pipe(
            tap((updatedEnrollment) => {
              patchState(
                store,
                updateEntity({
                  id: updatedEnrollment.id,
                  changes: updatedEnrollment,
                }),
              );
            }),
            catchError((err) => {
              patchState(store, {
                error: err.message,
              });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  })),
);
