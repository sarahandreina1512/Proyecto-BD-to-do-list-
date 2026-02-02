import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioService } from '../usuario/usuario.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private readonly usuarioService: UsuarioService,
        private readonly jwt: JwtService,
    ) {}

    async login(email: string, password: string) {
        const usuario= await this.usuarioService.findByEmail(email);

        if (!usuario) {
            throw new UnauthorizedException('Credenciales inválidas');
        }
        
        const passwordOk = await bcrypt.compare(password, usuario.password);
        if (!passwordOk) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const payload = { userId: usuario.id };
        const token = this.jwt.sign(payload);
        return { message: 'Login exitoso', token };
    }
}
