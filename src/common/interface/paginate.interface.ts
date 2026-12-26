export interface Ipaginate<T>{
    count: number;
    pages: number;
    limit: number;
    currentPage: number;
    docs: T[];
}