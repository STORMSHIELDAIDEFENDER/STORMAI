.PHONY: dev prod build stop clean logs restart

dev:
	docker compose up

prod:
	# TODO: add production deployment

build:
	# TODO: add production build

stop:
	docker compose down

clean:
	docker compose down -v --rmi local

logs:
	docker compose logs -f

restart:
	# TODO: add production restart
