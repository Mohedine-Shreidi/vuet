import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

interface ApiSuccessResponse<T> {
    success: true;
    data: T;
}

@Injectable()
export class ResponseInterceptor<T>
    implements NestInterceptor<T, ApiSuccessResponse<T>> {
    intercept(
        _context: ExecutionContext,
        next: CallHandler,
    ): Observable<ApiSuccessResponse<T>> {
        return next.handle().pipe(
            map((data) => ({
                success: true,
                data,
            })),
        );
    }
}
