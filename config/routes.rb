Rails.application.routes.draw do
  root "home#index"

  post "/contact", to: "contact#create"

  get "/home", to: redirect("/")
  get "/projects", to: redirect("/#ecosysteme")
  get "/contact", to: redirect("/#contact")
end
