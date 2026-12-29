import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Competitor, Course, CourseClass, Results } from './model';
import { ResultsDataService } from './results-data.service ';
import { ResultsSelectionService } from './results-selection.service';

describe('Results selection', () => {
   it('ranks a selected runner against the whole course or just their class', () => {
      const runner = Competitor.fromCumTimes(1, 'Ann', 'North', 3600, [0, 50, 110, 180]);
      const leader = Competitor.fromCumTimes(2, 'Ben', 'South', 3600, [0, 40, 100, 155]);
      const classes = [new CourseClass('A', 2, [runner]), new CourseClass('B', 2, [leader])];
      const results = new Results(classes, [new Course('Red', classes)]);
      results.setDerivedData();
      TestBed.configureTestingModule({
         providers: [{ provide: ResultsDataService, useValue: { results: signal(results) } }]
      });
      const selection = TestBed.inject(ResultsSelectionService);
      selection.selectCompetitors(runner);

      const classRanking = selection.rankings().get(runner);
      expect(classRanking.splitRanks).toEqual([1, 1, 1]);
      expect(classRanking.cumRanks).toEqual([1, 1, 1]);

      selection.setCourseOrClass(true);
      expect(selection.selectedCompetitors()).toEqual([runner]);
      expect(selection.rankings().get(runner)).toEqual({
         splitRanks: [2, 1, 2], // Equal times on the second leg
         cumRanks: [2, 2, 2],
         position: 2,
         winnerTime: 155
      });

      selection.setCourseOrClass(false);
      expect(selection.rankings().get(runner)).toEqual(classRanking);
   });
});
