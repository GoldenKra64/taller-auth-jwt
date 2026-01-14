import {
    Injectable,
    ConflictException,
    UnauthorizedException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    /**
     * REGISTRO DE USUARIO
     * 1. Verifica que el email no exista
     * 2. Hashea la contraseña
     * 3. Crea el usuario
     * 4. Retorna usuario sin contraseña
     * 5. algo mas? esta bien este algoritmo?
     */
    async register(registerDto: RegisterDto) {
        // implementa el algoritmo
        const { name, email, password } = registerDto;

        const existingUser = await this.usersService.findByEmail(email);
        if (existingUser) {
            throw new ConflictException('Email ya existe');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await this.usersService.create({
            name,
            email,
            password: hashedPassword,
        });

        const response = {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.createdAt,
        }

        return response;
    };

    /**
     * LOGIN DE USUARIO
     * 1. Busca usuario por email
     * 2. Verifica contraseña
     * 3. Genera token JWT
     * 4. Qué debería retornar?
     */
    async login(loginDto: LoginDto) {
        try {
            const { email, password } = loginDto;

            const user = await this.usersService.findByEmail(email);
            if (!user || !user.password) {
                throw new UnauthorizedException('Credenciales inválidas');
            }

            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new UnauthorizedException('Credenciales inválidas');
            }

            const token = this.jwtService.sign({
                id: user.id,
                email: user.email,
                name: user.name,
            });

            const response = {
                name: user.name,
                email: user.email,
                token,
            };

            return response;
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            console.error('Error en login:', error);
            throw new UnauthorizedException('Credenciales inválidas');
        }
    }

    getProfile(userId: number) {
        const user = this.usersService.findById(userId);
        return user;
    }
}