// More system design starter projects for the Online Code Editor (added to the Examples menu).
// Every project prints the same output on each run, so students can follow what each class does.

import type { LanguageId } from './languages';
import type { StarterProject } from './projects';

const f = (name: string, code: string) => ({ name, code });

export const moreProjects: Record<LanguageId, StarterProject[]> = {
  web: [], // web starter projects live in lib/web.ts
  /* ================================ Java ================================ */
  java: [
    {
      name: 'LRU Cache',
      about: 'HashMap + linked list',
      main: 'Main.java',
      files: [
        f('Main.java', `public class Main {
    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);
        cache.put(1, 100);
        cache.put(2, 200);
        System.out.println("get(1) = " + cache.get(1));
        cache.put(3, 300); // cache is full: the least recently used key (2) goes
        System.out.println("get(2) = " + cache.get(2));
        System.out.println("get(3) = " + cache.get(3));
        System.out.println("Most recent first: " + cache.order());
    }
}
`),
        f('LRUCache.java', `import java.util.HashMap;
import java.util.Map;

/** get and put in O(1): the map finds a node, the list keeps the usage order. */
public class LRUCache {
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0); // most recently used side
    private final Node tail = new Node(0, 0); // least recently used side

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        remove(n);
        addFront(n);
        return n.value;
    }

    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) {
            n.value = value;
            remove(n);
            addFront(n);
            return;
        }
        if (map.size() == capacity) {
            Node lru = tail.prev;
            remove(lru);
            map.remove(lru.key);
            System.out.println("Evicted key " + lru.key);
        }
        n = new Node(key, value);
        map.put(key, n);
        addFront(n);
    }

    public String order() {
        StringBuilder sb = new StringBuilder("[");
        for (Node n = head.next; n != tail; n = n.next) {
            sb.append(n.key);
            if (n.next != tail) sb.append(", ");
        }
        return sb.append("]").toString();
    }

    private void remove(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void addFront(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
    }
}
`),
        f('Node.java', `public class Node {
    int key;
    int value;
    Node prev;
    Node next;

    Node(int key, int value) {
        this.key = key;
        this.value = value;
    }
}
`),
      ],
    },
    {
      name: 'Elevator System',
      about: 'scheduling & enums',
      main: 'Main.java',
      files: [
        f('Main.java', `public class Main {
    public static void main(String[] args) {
        ElevatorController building = new ElevatorController(2);
        building.request(5);
        building.request(2); // elevator 1 is busy, so elevator 2 takes it
        building.run(3);
        building.request(8);
        building.run(6);
        building.status();
    }
}
`),
        f('ElevatorController.java', `import java.util.ArrayList;
import java.util.List;

/** Sends each call to the best elevator: an idle one close by beats a busy one. */
public class ElevatorController {
    private final List<Elevator> elevators = new ArrayList<>();

    public ElevatorController(int count) {
        for (int i = 1; i <= count; i++) elevators.add(new Elevator(i));
    }

    public void request(int floor) {
        Elevator best = elevators.get(0);
        for (Elevator e : elevators) {
            if (score(e, floor) < score(best, floor)) best = e;
        }
        System.out.println("Call at floor " + floor + " -> elevator " + best.getId());
        best.addStop(floor);
    }

    private int score(Elevator e, int floor) {
        int distance = Math.abs(e.getFloor() - floor);
        return e.isIdle() ? distance : distance + 10;
    }

    /** Move time forward: every elevator moves one floor per step. */
    public void run(int steps) {
        for (int t = 0; t < steps; t++) {
            for (Elevator e : elevators) e.step();
        }
    }

    public void status() {
        for (Elevator e : elevators) {
            System.out.println("Elevator " + e.getId() + ": floor " + e.getFloor() + ", " + e.getDirection());
        }
    }
}
`),
        f('Elevator.java', `import java.util.TreeSet;

public class Elevator {
    private final int id;
    private int floor = 0;
    private Direction direction = Direction.IDLE;
    private final TreeSet<Integer> stops = new TreeSet<>();

    public Elevator(int id) { this.id = id; }

    public int getId() { return id; }
    public int getFloor() { return floor; }
    public Direction getDirection() { return direction; }
    public boolean isIdle() { return direction == Direction.IDLE; }

    public void addStop(int target) {
        stops.add(target);
        if (direction == Direction.IDLE) {
            direction = target > floor ? Direction.UP : target < floor ? Direction.DOWN : Direction.IDLE;
        }
    }

    /** Move one floor towards the next stop. */
    public void step() {
        if (stops.isEmpty()) {
            direction = Direction.IDLE;
            return;
        }
        if (direction == Direction.UP) floor++;
        else if (direction == Direction.DOWN) floor--;

        if (stops.remove(floor)) System.out.println("Elevator " + id + " stopped at floor " + floor);

        if (stops.isEmpty()) direction = Direction.IDLE;
        else if (direction == Direction.UP && stops.higher(floor) == null) direction = Direction.DOWN;
        else if (direction == Direction.DOWN && stops.lower(floor) == null) direction = Direction.UP;
    }
}
`),
        f('Direction.java', `public enum Direction {
    UP, DOWN, IDLE
}
`),
      ],
    },
    {
      name: 'Vending Machine',
      about: 'state pattern',
      main: 'Main.java',
      files: [
        f('Main.java', `public class Main {
    public static void main(String[] args) {
        VendingMachine vm = new VendingMachine();
        vm.addProduct("A1", "Chips", 20, 2);
        vm.addProduct("B1", "Juice", 35, 0);

        vm.select("A1");      // no money yet
        vm.insertCoin(10);
        vm.select("A1");      // not enough
        vm.insertCoin(20);
        vm.select("A1");      // dispense + change
        vm.insertCoin(50);
        vm.select("B1");      // sold out
        vm.cancel();          // money back
    }
}
`),
        f('VendingMachine.java', `import java.util.LinkedHashMap;
import java.util.Map;

/** The machine passes every action to its current state. */
public class VendingMachine {
    private final Map<String, String> names = new LinkedHashMap<>();
    private final Map<String, Integer> prices = new LinkedHashMap<>();
    private final Map<String, Integer> stock = new LinkedHashMap<>();
    private State state = new IdleState();
    private int balance;

    public void addProduct(String code, String name, int price, int count) {
        names.put(code, name);
        prices.put(code, price);
        stock.put(code, count);
    }

    public void insertCoin(int amount) { state.insertCoin(this, amount); }
    public void select(String code) { state.select(this, code); }
    public void cancel() { state.cancel(this); }

    void setState(State s) { state = s; }
    int getBalance() { return balance; }
    void addBalance(int amount) { balance += amount; }
    Integer priceOf(String code) { return prices.get(code); }
    int stockOf(String code) { return stock.getOrDefault(code, 0); }
    String nameOf(String code) { return names.get(code); }

    int takeBalance() {
        int b = balance;
        balance = 0;
        return b;
    }

    void dispense(String code, int price) {
        stock.put(code, stock.get(code) - 1);
        balance -= price;
        System.out.println("Here is your " + names.get(code));
        if (balance > 0) System.out.println("Change: Rs " + takeBalance());
    }
}
`),
        f('State.java', `public interface State {
    void insertCoin(VendingMachine m, int amount);
    void select(VendingMachine m, String code);
    void cancel(VendingMachine m);
}
`),
        f('IdleState.java', `public class IdleState implements State {
    public void insertCoin(VendingMachine m, int amount) {
        m.addBalance(amount);
        System.out.println("Inserted Rs " + amount + ", balance Rs " + m.getBalance());
        m.setState(new HasMoneyState());
    }

    public void select(VendingMachine m, String code) {
        System.out.println("Please insert money first");
    }

    public void cancel(VendingMachine m) {
        System.out.println("Nothing to return");
    }
}
`),
        f('HasMoneyState.java', `public class HasMoneyState implements State {
    public void insertCoin(VendingMachine m, int amount) {
        m.addBalance(amount);
        System.out.println("Inserted Rs " + amount + ", balance Rs " + m.getBalance());
    }

    public void select(VendingMachine m, String code) {
        Integer price = m.priceOf(code);
        if (price == null) {
            System.out.println("No product " + code);
        } else if (m.stockOf(code) == 0) {
            System.out.println(m.nameOf(code) + " is sold out");
        } else if (m.getBalance() < price) {
            System.out.println("Need Rs " + (price - m.getBalance()) + " more for " + m.nameOf(code));
        } else {
            m.dispense(code, price);
            m.setState(new IdleState());
        }
    }

    public void cancel(VendingMachine m) {
        System.out.println("Returned Rs " + m.takeBalance());
        m.setState(new IdleState());
    }
}
`),
      ],
    },
    {
      name: 'Movie Ticket Booking',
      about: 'seats & bookings',
      main: 'Main.java',
      files: [
        f('Main.java', `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        Show show = new Show("Interstellar", "7:00 PM", 3, 5);
        BookingService service = new BookingService();
        System.out.println(show.getTitle());

        service.book(show, "Anil", Arrays.asList("A1", "A2"));
        service.book(show, "Bhavya", Arrays.asList("A2", "A3")); // A2 is taken
        service.book(show, "Bhavya", Arrays.asList("B3", "B4", "B5"));
        show.printLayout();
    }
}
`),
        f('Show.java', `import java.util.LinkedHashMap;
import java.util.Map;

public class Show {
    private final String movie;
    private final String time;
    private final Map<String, Seat> seats = new LinkedHashMap<>();

    public Show(String movie, String time, int rows, int perRow) {
        this.movie = movie;
        this.time = time;
        for (int r = 0; r < rows; r++) {
            for (int c = 1; c <= perRow; c++) {
                String id = "" + (char) ('A' + r) + c;
                seats.put(id, new Seat(id));
            }
        }
    }

    public String getTitle() { return movie + " @ " + time; }
    public Seat seat(String id) { return seats.get(id); }

    public void printLayout() {
        StringBuilder sb = new StringBuilder();
        char row = 0;
        for (Seat s : seats.values()) {
            char r = s.getId().charAt(0);
            if (r != row) {
                if (row != 0) sb.append('\\n');
                row = r;
                sb.append(row).append("  ");
            }
            sb.append(s.isBooked() ? "[X]" : "[ ]");
        }
        System.out.println(sb);
    }
}
`),
        f('Seat.java', `public class Seat {
    private final String id;
    private boolean booked;

    public Seat(String id) { this.id = id; }

    public String getId() { return id; }
    public boolean isBooked() { return booked; }
    void book() { booked = true; }
}
`),
        f('BookingService.java', `import java.util.List;

public class BookingService {
    private static final int PRICE = 150;

    /** synchronized: two people can never book the same seat at the same time. */
    public synchronized Booking book(Show show, String user, List<String> seatIds) {
        for (String id : seatIds) {
            Seat s = show.seat(id);
            if (s == null || s.isBooked()) {
                System.out.println(user + ": seat " + id + " is not available, booking cancelled");
                return null;
            }
        }
        for (String id : seatIds) show.seat(id).book();
        Booking b = new Booking(user, seatIds, seatIds.size() * PRICE);
        System.out.println(b);
        return b;
    }
}
`),
        f('Booking.java', `import java.util.List;

public class Booking {
    private static int nextId = 1;
    private final int id;
    private final String user;
    private final List<String> seats;
    private final int amount;

    public Booking(String user, List<String> seats, int amount) {
        this.id = nextId++;
        this.user = user;
        this.seats = seats;
        this.amount = amount;
    }

    @Override
    public String toString() {
        return "Booking #" + id + " for " + user + ": seats " + seats + ", Rs " + amount;
    }
}
`),
      ],
    },
    {
      name: 'Snake and Ladder',
      about: 'game design',
      main: 'Main.java',
      files: [
        f('Main.java', `public class Main {
    public static void main(String[] args) {
        Board board = new Board(30);
        board.addLadder(3, 22);
        board.addLadder(8, 16);
        board.addLadder(20, 29);
        board.addSnake(27, 1);
        board.addSnake(21, 9);
        board.addSnake(17, 4);

        Game game = new Game(board, new Dice(7)); // fixed seed: same game every run
        game.addPlayer("Asha");
        game.addPlayer("Ravi");
        game.play();
    }
}
`),
        f('Game.java', `import java.util.ArrayDeque;
import java.util.Deque;

public class Game {
    private final Board board;
    private final Dice dice;
    private final Deque<Player> turns = new ArrayDeque<>();

    public Game(Board board, Dice dice) {
        this.board = board;
        this.dice = dice;
    }

    public void addPlayer(String name) { turns.add(new Player(name)); }

    public void play() {
        for (int move = 1; move <= 500; move++) {
            Player p = turns.poll();
            int roll = dice.roll();
            int next = p.getPosition() + roll;
            if (next > board.getSize()) { // must land exactly on the last square
                turns.add(p);
                continue;
            }
            System.out.println(p.getName() + " rolls " + roll + ": " + p.getPosition() + " -> " + next);
            next = board.land(next, p.getName());
            p.setPosition(next);
            if (next == board.getSize()) {
                System.out.println(p.getName() + " wins!");
                return;
            }
            turns.add(p);
        }
        System.out.println("Game stopped after 500 moves");
    }
}
`),
        f('Board.java', `import java.util.HashMap;
import java.util.Map;

public class Board {
    private final int size;
    private final Map<Integer, Integer> jumps = new HashMap<>();

    public Board(int size) { this.size = size; }

    public int getSize() { return size; }
    public void addSnake(int head, int tail) { jumps.put(head, tail); }
    public void addLadder(int bottom, int top) { jumps.put(bottom, top); }

    /** Where a player ends up after landing on a square. */
    public int land(int square, String who) {
        Integer to = jumps.get(square);
        if (to == null) return square;
        System.out.println("   " + who + (to < square ? " is bitten by a snake: " : " climbs a ladder: ") + square + " -> " + to);
        return to;
    }
}
`),
        f('Dice.java', `import java.util.Random;

public class Dice {
    private final Random random;

    public Dice(long seed) { random = new Random(seed); }

    public int roll() { return random.nextInt(6) + 1; }
}
`),
        f('Player.java', `public class Player {
    private final String name;
    private int position;

    public Player(String name) { this.name = name; }

    public String getName() { return name; }
    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }
}
`),
      ],
    },
  ],

  /* =============================== Python =============================== */
  python: [
    {
      name: 'Splitwise (expense sharing)',
      about: 'balances & settle up',
      main: 'main.py',
      files: [
        f('main.py', `from expense import Expense
from ledger import Ledger
from settle import settle

trip = Ledger()
trip.add(Expense("Arjun", 1200, ["Arjun", "Divya", "Kiran"], "hotel"))
trip.add(Expense("Divya", 600, ["Arjun", "Divya", "Kiran"], "food"))
trip.add(Expense("Kiran", 300, ["Divya", "Kiran"], "cab"))

print("\\nBalances:")
for name, amount in trip.balances().items():
    print(f"  {name}: {'gets back' if amount >= 0 else 'owes'} {abs(amount)}")

print("\\nSettle up:")
for payer, payee, amount in settle(trip.balances()):
    print(f"  {payer} pays {payee} {amount}")
`),
        f('expense.py', `class Expense:
    def __init__(self, paid_by, amount, members, note=""):
        self.paid_by = paid_by
        self.amount = amount
        self.members = members
        self.note = note

    def shares(self):
        """Split equally between the members."""
        share = round(self.amount / len(self.members), 2)
        return {member: share for member in self.members}
`),
        f('ledger.py', `from collections import defaultdict


class Ledger:
    def __init__(self):
        self.balance = defaultdict(float)  # + gets money back, - owes money

    def add(self, expense):
        self.balance[expense.paid_by] += expense.amount
        for member, share in expense.shares().items():
            self.balance[member] -= share
        print(f"{expense.paid_by} paid {expense.amount} for {expense.note} (split {len(expense.members)} ways)")

    def balances(self):
        return {name: round(value, 2) for name, value in self.balance.items()}
`),
        f('settle.py', `def settle(balances):
    """Fewest payments: the biggest debtor pays the biggest creditor until everyone is even."""
    debtors = sorted(((-v, n) for n, v in balances.items() if v < -0.01), reverse=True)
    creditors = sorted(((v, n) for n, v in balances.items() if v > 0.01), reverse=True)
    payments = []
    i = j = 0
    while i < len(debtors) and j < len(creditors):
        owe, debtor = debtors[i]
        get, creditor = creditors[j]
        pay = round(min(owe, get), 2)
        payments.append((debtor, creditor, pay))
        debtors[i] = (owe - pay, debtor)
        creditors[j] = (get - pay, creditor)
        if debtors[i][0] < 0.01:
            i += 1
        if creditors[j][0] < 0.01:
            j += 1
    return payments
`),
      ],
    },
    {
      name: 'Rate Limiter',
      about: 'token bucket & sliding window',
      main: 'main.py',
      files: [
        f('main.py', `from clock import FakeClock
from sliding_window import SlidingWindowLog
from token_bucket import TokenBucket

WAITS = [0, 0, 0, 0, 0.5, 0.5, 1, 0]  # seconds to wait before each request


def demo(title, limiter, clock):
    print(title)
    for wait in WAITS:
        clock.advance(wait)
        result = "OK" if limiter.allow() else "BLOCKED"
        print(f"  t={clock.time():.1f}s  {result}")


clock = FakeClock()
demo("Token bucket: 3 requests, refills 1 per second", TokenBucket(3, 1, clock), clock)

clock = FakeClock()
demo("Sliding window: 3 requests per second", SlidingWindowLog(3, 1, clock), clock)
`),
        f('token_bucket.py', `class TokenBucket:
    """Each request takes a token; tokens refill at a steady rate up to the capacity."""

    def __init__(self, capacity, refill_per_sec, clock):
        self.capacity = capacity
        self.rate = refill_per_sec
        self.clock = clock
        self.tokens = capacity
        self.last = clock.time()

    def allow(self):
        now = self.clock.time()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`),
        f('sliding_window.py', `from collections import deque


class SlidingWindowLog:
    """Allow at most \`limit\` requests in any window of \`window_sec\` seconds."""

    def __init__(self, limit, window_sec, clock):
        self.limit = limit
        self.window = window_sec
        self.clock = clock
        self.log = deque()

    def allow(self):
        now = self.clock.time()
        while self.log and now - self.log[0] >= self.window:
            self.log.popleft()
        if len(self.log) < self.limit:
            self.log.append(now)
            return True
        return False
`),
        f('clock.py', `class FakeClock:
    """A clock we move by hand, so the demo gives the same output every time."""

    def __init__(self):
        self.now = 0.0

    def time(self):
        return self.now

    def advance(self, seconds):
        self.now += seconds
`),
      ],
    },
    {
      name: 'Ride Sharing',
      about: 'matching & surge pricing',
      main: 'main.py',
      files: [
        f('main.py', `from matcher import Matcher
from models import Driver, Location, Rider
from pricing import surge_for

drivers = [Driver("Ramesh", Location(0, 0)), Driver("Suresh", Location(5, 5))]
matcher = Matcher(drivers)

requests = [
    (Rider("Priya", Location(1, 1)), Location(4, 5)),
    (Rider("Rahul", Location(6, 4)), Location(0, 2)),
    (Rider("Neha", Location(2, 2)), Location(8, 8)),
]
surge = surge_for(len(requests), len(drivers))
print(f"{len(requests)} requests, {len(drivers)} drivers -> surge x{surge}\\n")

first = matcher.book(*requests[0], surge)
matcher.book(*requests[1], surge)
matcher.book(*requests[2], surge)  # no driver free
matcher.finish(first, requests[0][1])
matcher.book(*requests[2], surge)
`),
        f('models.py', `import math


class Location:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def distance(self, other):
        return round(math.hypot(self.x - other.x, self.y - other.y), 1)


class Driver:
    def __init__(self, name, location):
        self.name = name
        self.location = location
        self.available = True


class Rider:
    def __init__(self, name, location):
        self.name = name
        self.location = location
`),
        f('matcher.py', `from pricing import fare


class Matcher:
    def __init__(self, drivers):
        self.drivers = drivers

    def nearest(self, rider):
        free = [d for d in self.drivers if d.available]
        return min(free, key=lambda d: d.location.distance(rider.location)) if free else None

    def book(self, rider, destination, surge=1.0):
        driver = self.nearest(rider)
        if driver is None:
            print(f"{rider.name}: no drivers nearby, please try again")
            return None
        driver.available = False
        km = rider.location.distance(destination)
        away = driver.location.distance(rider.location)
        print(f"{rider.name} -> {driver.name} ({away} km away), trip {km} km, fare Rs {fare(km, surge)}")
        return driver

    def finish(self, driver, at):
        driver.available = True
        driver.location = at
        print(f"{driver.name} finished the trip and is free again")
`),
        f('pricing.py', `BASE_FARE = 40
PER_KM = 12


def fare(km, surge=1.0):
    return round((BASE_FARE + PER_KM * km) * surge)


def surge_for(requests, drivers):
    """More riders than drivers -> prices go up."""
    if drivers == 0:
        return 2.0
    return 1.5 if requests / drivers > 1 else 1.0
`),
      ],
    },
    {
      name: 'Notification Service',
      about: 'observer pattern',
      main: 'main.py',
      files: [
        f('main.py', `from channels import SMS, Email, Push
from notifier import Notifier

hub = Notifier([Email(), SMS(), Push()])
hub.subscribe("asha", "placements", "email", "push")
hub.subscribe("ravi", "placements", "sms")
hub.subscribe("ravi", "results", "email")

hub.publish("placements", "TCS drive on 12 Dec, register by 10 Dec")
hub.publish("results", "Semester 5 results are out")
`),
        f('notifier.py', `from collections import defaultdict


class Notifier:
    """Users subscribe to topics and choose their channels (observer pattern)."""

    def __init__(self, channels):
        self.channels = {c.name: c for c in channels}
        self.subscribers = defaultdict(list)

    def subscribe(self, user, topic, *channel_names):
        self.subscribers[topic].append((user, channel_names))

    def publish(self, topic, message):
        print(f"[{topic}] {message}")
        for user, names in self.subscribers[topic]:
            for name in names:
                self.channels[name].send(user, message)
`),
        f('channels.py', `class Channel:
    name = "channel"

    def send(self, user, message):
        raise NotImplementedError


class Email(Channel):
    name = "email"

    def send(self, user, message):
        print(f"  email to {user}@mail.com: {message}")


class SMS(Channel):
    name = "sms"

    def send(self, user, message):
        print(f"  SMS to {user}: {message[:30]}...")


class Push(Channel):
    name = "push"

    def send(self, user, message):
        print(f"  push to {user}'s phone: {message}")
`),
      ],
    },
  ],

  /* ================================= C ================================== */
  c: [
    {
      name: 'Hash Map',
      about: 'hashing & chaining',
      main: 'main.c',
      files: [
        f('main.c', `#include <stdio.h>
#include "hashmap.h"

int main() {
    HashMap *marks = hm_create(5);
    hm_put(marks, "kiran", 82);
    hm_put(marks, "meena", 91);
    hm_put(marks, "rahul", 67);
    hm_put(marks, "sita", 75);
    hm_put(marks, "kiran", 88); /* update an existing key */

    int v;
    if (hm_get(marks, "kiran", &v)) printf("kiran -> %d\\n", v);
    hm_remove(marks, "rahul");
    printf("rahul %s\\n", hm_get(marks, "rahul", &v) ? "found" : "removed");

    printf("%d keys in %d buckets:\\n", marks->count, marks->size);
    hm_print(marks);
    hm_free(marks);
    return 0;
}
`),
        f('hashmap.h', `#ifndef HASHMAP_H
#define HASHMAP_H

typedef struct Entry {
    char key[32];
    int value;
    struct Entry *next;
} Entry;

typedef struct {
    Entry **buckets;
    int size;
    int count;
} HashMap;

HashMap *hm_create(int size);
void hm_put(HashMap *m, const char *key, int value);
int hm_get(HashMap *m, const char *key, int *value);
int hm_remove(HashMap *m, const char *key);
void hm_print(HashMap *m);
void hm_free(HashMap *m);

#endif
`),
        f('hashmap.c', `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "hashmap.h"

/* djb2 string hash */
static unsigned hash(const char *s) {
    unsigned h = 5381;
    while (*s) h = h * 33 + (unsigned char)*s++;
    return h;
}

HashMap *hm_create(int size) {
    HashMap *m = malloc(sizeof *m);
    m->buckets = calloc(size, sizeof(Entry *));
    m->size = size;
    m->count = 0;
    return m;
}

void hm_put(HashMap *m, const char *key, int value) {
    unsigned i = hash(key) % m->size;
    for (Entry *e = m->buckets[i]; e; e = e->next) {
        if (strcmp(e->key, key) == 0) {
            e->value = value;
            return;
        }
    }
    Entry *e = malloc(sizeof *e);
    strncpy(e->key, key, sizeof e->key - 1);
    e->key[sizeof e->key - 1] = '\\0';
    e->value = value;
    e->next = m->buckets[i]; /* add to the front of the chain */
    m->buckets[i] = e;
    m->count++;
}

int hm_get(HashMap *m, const char *key, int *value) {
    for (Entry *e = m->buckets[hash(key) % m->size]; e; e = e->next) {
        if (strcmp(e->key, key) == 0) {
            *value = e->value;
            return 1;
        }
    }
    return 0;
}

int hm_remove(HashMap *m, const char *key) {
    Entry **p = &m->buckets[hash(key) % m->size];
    for (; *p; p = &(*p)->next) {
        if (strcmp((*p)->key, key) == 0) {
            Entry *gone = *p;
            *p = gone->next;
            free(gone);
            m->count--;
            return 1;
        }
    }
    return 0;
}

void hm_print(HashMap *m) {
    for (int i = 0; i < m->size; i++) {
        if (!m->buckets[i]) continue;
        printf("  bucket %d:", i);
        for (Entry *e = m->buckets[i]; e; e = e->next) printf(" %s=%d", e->key, e->value);
        printf("\\n");
    }
}

void hm_free(HashMap *m) {
    for (int i = 0; i < m->size; i++) {
        Entry *e = m->buckets[i];
        while (e) {
            Entry *next = e->next;
            free(e);
            e = next;
        }
    }
    free(m->buckets);
    free(m);
}
`),
      ],
    },
  ],

  /* ================================ C++ ================================= */
  cpp: [
    {
      name: 'LRU Cache',
      about: 'list + unordered_map',
      main: 'main.cpp',
      files: [
        f('main.cpp', `#include <iostream>
#include "lru_cache.h"
using namespace std;

int main() {
    LRUCache cache(3);
    cache.put(1, "home page");
    cache.put(2, "courses");
    cache.put(3, "about");

    string page;
    if (cache.get(1, page)) cout << "get(1) = " << page << endl;
    cache.put(4, "contact"); // full: the least recently used key (2) goes
    cout << "get(2) " << (cache.get(2, page) ? "found" : "missing") << endl;
    cout << "Most recent first: " << cache.order() << endl;
    return 0;
}
`),
        f('lru_cache.h', `#ifndef LRU_CACHE_H
#define LRU_CACHE_H

#include <list>
#include <string>
#include <unordered_map>
#include <utility>

class LRUCache {
    int capacity;
    std::list<std::pair<int, std::string>> items; // most recent first
    std::unordered_map<int, std::list<std::pair<int, std::string>>::iterator> index;

public:
    explicit LRUCache(int capacity);
    bool get(int key, std::string& value);
    void put(int key, const std::string& value);
    std::string order() const;
};

#endif
`),
        f('lru_cache.cpp', `#include "lru_cache.h"
#include <iostream>

LRUCache::LRUCache(int capacity) : capacity(capacity) {}

bool LRUCache::get(int key, std::string& value) {
    auto it = index.find(key);
    if (it == index.end()) return false;
    items.splice(items.begin(), items, it->second); // move to the front in O(1)
    value = it->second->second;
    return true;
}

void LRUCache::put(int key, const std::string& value) {
    auto it = index.find(key);
    if (it != index.end()) {
        it->second->second = value;
        items.splice(items.begin(), items, it->second);
        return;
    }
    if ((int)items.size() == capacity) {
        auto& last = items.back();
        std::cout << "Evicted key " << last.first << std::endl;
        index.erase(last.first);
        items.pop_back();
    }
    items.emplace_front(key, value);
    index[key] = items.begin();
}

std::string LRUCache::order() const {
    std::string s;
    for (const auto& item : items) {
        if (!s.empty()) s += " ";
        s += std::to_string(item.first);
    }
    return s;
}
`),
      ],
    },
    {
      name: 'Inventory Management',
      about: 'classes & maps',
      main: 'main.cpp',
      files: [
        f('main.cpp', `#include "inventory.h"

int main() {
    Inventory shop;
    shop.add({"P100", "Notebook", 45.0, 30, 10});
    shop.add({"P200", "Pen", 10.0, 50, 15});
    shop.add({"P300", "Calculator", 650.0, 4, 2});

    shop.sell("P100", 22);
    shop.sell("P300", 5);  // not enough stock
    shop.sell("P200", 40);
    shop.restock("P200", 100);
    shop.report();
    return 0;
}
`),
        f('product.h', `#ifndef PRODUCT_H
#define PRODUCT_H

#include <string>

struct Product {
    std::string sku;
    std::string name;
    double price;
    int quantity;
    int reorderLevel; // warn when stock falls to this level
};

#endif
`),
        f('inventory.h', `#ifndef INVENTORY_H
#define INVENTORY_H

#include <map>
#include <string>
#include "product.h"

class Inventory {
    std::map<std::string, Product> products;

public:
    void add(const Product& p);
    bool sell(const std::string& sku, int qty);
    void restock(const std::string& sku, int qty);
    void report() const;
};

#endif
`),
        f('inventory.cpp', `#include "inventory.h"
#include <iomanip>
#include <iostream>
using namespace std;

void Inventory::add(const Product& p) { products[p.sku] = p; }

bool Inventory::sell(const string& sku, int qty) {
    auto it = products.find(sku);
    if (it == products.end()) {
        cout << "Unknown item " << sku << endl;
        return false;
    }
    Product& p = it->second;
    if (p.quantity < qty) {
        cout << "Only " << p.quantity << " " << p.name << " left, cannot sell " << qty << endl;
        return false;
    }
    p.quantity -= qty;
    cout << "Sold " << qty << " x " << p.name << " = Rs " << fixed << setprecision(2) << qty * p.price << endl;
    if (p.quantity <= p.reorderLevel) cout << "  Low stock: reorder " << p.name << endl;
    return true;
}

void Inventory::restock(const string& sku, int qty) {
    auto it = products.find(sku);
    if (it == products.end()) return;
    it->second.quantity += qty;
    cout << "Restocked " << it->second.name << " (+" << qty << ")" << endl;
}

void Inventory::report() const {
    double value = 0;
    cout << "\\nStock report" << endl;
    for (const auto& [sku, p] : products) {
        cout << "  " << left << setw(6) << sku << setw(12) << p.name << right << setw(4) << p.quantity << endl;
        value += p.price * p.quantity;
    }
    cout << "  Total stock value: Rs " << fixed << setprecision(2) << value << endl;
}
`),
      ],
    },
  ],

  /* ============================= JavaScript ============================= */
  javascript: [
    {
      name: 'Shopping Cart',
      about: 'discount strategies',
      main: 'main.js',
      files: [
        f('main.js', `const Cart = require("./cart");
const { percentOff, flatOff } = require("./discounts");

const cart = new Cart();
cart.add("BK1", 2);
cart.add("CR1");
cart.add("XX9"); // not in the catalog

cart.useDiscount(flatOff(500, 3000));
cart.checkout();

cart.useDiscount(percentOff(10));
cart.checkout();
`),
        f('cart.js', `const catalog = require("./catalog");

class Cart {
  constructor() {
    this.items = new Map(); // product id -> quantity
    this.discount = null;
  }

  add(id, qty = 1) {
    const product = catalog.find(id);
    if (!product) return console.log(\`No product \${id}\`);
    this.items.set(id, (this.items.get(id) || 0) + qty);
    console.log(\`Added \${qty} x \${product.name}\`);
  }

  useDiscount(discount) {
    this.discount = discount;
  }

  subtotal() {
    let total = 0;
    for (const [id, qty] of this.items) total += catalog.find(id).price * qty;
    return total;
  }

  checkout() {
    const sub = this.subtotal();
    const off = this.discount ? Math.min(this.discount.apply(sub), sub) : 0;
    console.log(\`\\nSubtotal: Rs \${sub}\`);
    if (off) console.log(\`Discount (\${this.discount.label}): -Rs \${off}\`);
    console.log(\`Total: Rs \${sub - off}\`);
  }
}

module.exports = Cart;
`),
        f('catalog.js', `const products = {
  BK1: { name: "DSA Book", price: 499 },
  CR1: { name: "Python Course", price: 2999 },
  HP1: { name: "Headphones", price: 1299 },
};

module.exports = { find: id => products[id] };
`),
        f('discounts.js', `// Each discount is a small object with the same shape (strategy pattern).
const percentOff = pct => ({
  label: \`\${pct}% off\`,
  apply: total => Math.round((total * pct) / 100),
});

const flatOff = (amount, minimum) => ({
  label: \`Rs \${amount} off above Rs \${minimum}\`,
  apply: total => (total >= minimum ? amount : 0),
});

module.exports = { percentOff, flatOff };
`),
      ],
    },
    {
      name: 'Chat Room (event bus)',
      about: 'publish / subscribe',
      main: 'main.js',
      files: [
        f('main.js', `const EventBus = require("./eventBus");
const ChatRoom = require("./chatRoom");
const User = require("./user");

const bus = new EventBus();
bus.on("joined", e => console.log(\`\${e.user} joined #\${e.room}\`));

const room = new ChatRoom("placements", bus);
const asha = new User("Asha", bus);
const ravi = new User("Ravi", bus);
const neha = new User("Neha", bus);
[asha, ravi, neha].forEach(u => room.join(u));

room.send(asha, "Anyone attending the TCS drive?");
neha.leave(); // Neha stops getting messages
room.send(ravi, "Yes, see you there!");
`),
        f('eventBus.js', `class EventBus {
  constructor() {
    this.handlers = {};
  }

  on(event, handler) {
    (this.handlers[event] = this.handlers[event] || []).push(handler);
    return () => this.off(event, handler); // call to unsubscribe
  }

  off(event, handler) {
    this.handlers[event] = (this.handlers[event] || []).filter(h => h !== handler);
  }

  emit(event, data) {
    (this.handlers[event] || []).forEach(handler => handler(data));
  }
}

module.exports = EventBus;
`),
        f('chatRoom.js', `class ChatRoom {
  constructor(name, bus) {
    this.name = name;
    this.bus = bus;
    this.members = new Set();
  }

  join(user) {
    this.members.add(user.name);
    this.bus.emit("joined", { room: this.name, user: user.name });
  }

  send(from, text) {
    if (!this.members.has(from.name)) return console.log(\`\${from.name} is not in #\${this.name}\`);
    console.log(\`\${from.name}: \${text}\`);
    this.bus.emit("message", { room: this.name, from: from.name, text });
  }
}

module.exports = ChatRoom;
`),
        f('user.js', `class User {
  constructor(name, bus) {
    this.name = name;
    this.unsubscribe = bus.on("message", m => {
      if (m.from !== name) console.log(\`  \${name} got it\`);
    });
  }

  leave() {
    this.unsubscribe();
  }
}

module.exports = User;
`),
      ],
    },
  ],
};
