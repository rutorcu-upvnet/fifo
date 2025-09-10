`timescale 1ns/1ps

module FIFO
#(
	parameter WIDTH=8, 
	parameter DEPTH=32
)
(
    input logic CLOCK,
    input logic RESET_N,
    input logic CLEAR_N,
    input logic READ,
    input logic WRITE,
    input logic [WIDTH-1:0] DATA_IN,
    output logic [WIDTH-1:0] DATA_OUT,
    output logic [$clog2(DEPTH):0] USE_DW,
    output logic F_EMPTY_N,
    output logic F_FULL_N
);

logic ENA_READ, ENA_WRITE, ENA_DW, UP_DOWN;
logic [$clog2(DEPTH)-1:0] WR_ADDRESS, RD_ADDRESS;
logic CNT1, CNT31;


// instance of ram dp
ram_dp #(
	.WIDTH(WIDTH),
	.DEPTH(DEPTH)
) ram_dp_inst (
	.CLOCK(CLOCK),
	.WRITE(WRITE),
	.READ(READ),
	.DATA_IN(DATA_IN),
	.DATA_OUT(DATA_OUT),
    .WR_ADDRESS(WR_ADDRESS),
    .RD_ADDRESS(RD_ADDRESS)
);

// instance of counters
counter #(
    .DEPTH(DEPTH)
) write_counter (
    .CLOCK(CLOCK),
    .RESET_N(RESET_N),
    .CLEAR_N(CLEAR_N),
    .ENABLE(ENA_WRITE),
    .UP_DOWN(1'b1), // count up
    .COUNT(WR_ADDRESS)
);

counter #(
    .DEPTH(DEPTH)
) read_counter (
    .CLOCK(CLOCK),
    .RESET_N(RESET_N),
    .CLEAR_N(CLEAR_N),
    .ENABLE(ENA_READ),
    .UP_DOWN(1'b1), // count up
    .COUNT(RD_ADDRESS)
);

counter #(
    .DEPTH(DEPTH+1) // +1 to count from 0 to DEPTH
) use_dw_counter (
    .CLOCK(CLOCK),
    .RESET_N(RESET_N),
    .CLEAR_N(CLEAR_N),
    .ENABLE(ENA_DW),
    .UP_DOWN(UP_DOWN),
    .COUNT(USE_DW)
);

// instance of fsm
fsm fsm_inst (
    .CLOCK(CLOCK),
    .RESET_N(RESET_N),
    .CLEAR_N(CLEAR_N),
    .READ(READ),
    .WRITE(WRITE),
    .CNT1(CNT1),
    .CNT31(CNT31),
    .F_EMPTY_N(F_EMPTY_N),
    .F_FULL_N(F_FULL_N),
    .UP_DOWN(UP_DOWN),
    .ENA_READ(ENA_READ),
    .ENA_WRITE(ENA_WRITE),
    .ENA_DW(ENA_DW)
);

assign CNT1 = (USE_DW == 1);
assign CNT31 = (USE_DW == DEPTH-1);



endmodule
