import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyState,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "./Table";
import styles from "./Table.module.css";

describe("Table", () => {
  it("renders scroll region wrapper, minWidth, header cells, and aligned cells", () => {
    render(
      <Table ariaLabel="Danh sách lượt xe" minWidth="720px">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Biển số</TableHeaderCell>
            <TableHeaderCell align="center">Loại</TableHeaderCell>
            <TableHeaderCell align="right">Số lượt</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>29A-12345</TableCell>
            <TableCell align="center">Ô tô</TableCell>
            <TableCell align="right">4</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    const region = screen.getByRole("region", { name: "Danh sách lượt xe" });
    expect(region).toHaveAttribute("data-scroll-container", "true");
    expect(region).toHaveAttribute("tabindex", "0");

    const table = screen.getByRole("table");
    expect(table).toHaveStyle({ minWidth: "720px" });

    const countHeader = screen.getByRole("columnheader", { name: "Số lượt" });
    expect(countHeader).toHaveAttribute("scope", "col");
    expect(countHeader).toHaveClass(styles.alignRight);

    expect(screen.getByRole("cell", { name: "Ô tô" })).toHaveClass(
      styles.alignCenter
    );
  });

  it("uses default ariaLabel and renders TableEmptyState", () => {
    render(
      <Table>
        <TableBody>
          <TableEmptyState
            colSpan={3}
            title="Chưa có dữ liệu"
            description="Thử thay đổi bộ lọc ngày trực."
          />
        </TableBody>
      </Table>
    );

    expect(
      screen.getByRole("region", { name: "Bảng dữ liệu" })
    ).toBeInTheDocument();
    const emptyCell = screen.getByText("Chưa có dữ liệu").closest("td");
    expect(emptyCell).toHaveAttribute("colspan", "3");
    expect(
      screen.getByText("Thử thay đổi bộ lọc ngày trực.")
    ).toBeInTheDocument();
  });
});

