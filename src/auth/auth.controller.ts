import { Controller, Post, Body, Res } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor( private readonly auth: AuthService){}
    @Post('login')
    async login(@Body() body: any) {
        const { email, password } = body;
        return this.auth.login(email, password);
    }

    @Post('logout')
    logout() {
        return {message: 'logout existoso' };
    }
}
