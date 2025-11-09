import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoiceSelectorComponent } from './voice-selector.component';

describe('VoiceSelectorComponent', () => {
  let component: VoiceSelectorComponent;
  let fixture: ComponentFixture<VoiceSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VoiceSelectorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoiceSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
