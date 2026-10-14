// TODO: learn about pagination, IT's a DTO(Data Transfer Object )

export type Pagination<T> = {
	pageIndex: number;
	pageSize: number;
	count: number
	data: T[];
};
