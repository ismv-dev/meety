import { Component } from '@angular/core';
import { HomeCalendar } from "./home_calendar";
import { HomeTasks } from "./home_tasks_list";

@Component({
  selector: 'home',
  imports: [HomeCalendar, HomeTasks],
  templateUrl: 'home.html',
  styleUrl: 'home.css',
})
export class Home {}
