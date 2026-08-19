import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Meetings } from './meetings/meetings';
import { Contacts } from './contacts/contacts';
import { Login } from './login/login';
import { Register } from './register/register';

export const routes: Routes = [
    {
        path: '',
        title: 'Home',
        component: Home
    },
    {
        path: 'meetings',
        title: 'Meetings',
        component: Meetings
    },
    {
        path: 'contacts',
        title: 'Contacts',
        component: Contacts
    },
    {
        path: 'login',
        title: 'Login',
        component: Login
    },
    {
        path: 'register',
        title: 'Register',
        component: Register
    }
];
