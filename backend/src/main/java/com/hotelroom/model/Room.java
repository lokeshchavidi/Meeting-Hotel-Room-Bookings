package com.hotelroom.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "rooms", uniqueConstraints = @UniqueConstraint(columnNames = "name"))
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Room name is required")
    @Column(nullable = false, unique = true)
    private String name;

    @NotNull(message = "Floor is required")
    @Column(nullable = false)
    private Integer floor;

    @NotNull(message = "Capacity is required")
    @Min(value = 2, message = "Capacity must be at least 2")
    @Max(value = 50, message = "Capacity must be at most 50")
    @Column(nullable = false)
    private Integer capacity;

    public Room() {
    }

    public Room(String name, Integer floor, Integer capacity) {
        this.name = name;
        this.floor = floor;
        this.capacity = capacity;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }
}
