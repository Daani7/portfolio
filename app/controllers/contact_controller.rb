require "json"

class ContactController < ApplicationController
  def create
    # Honeypot anti-spam
    if params[:website].present?
      render json: { ok: true, message: "Message envoyé." }, status: :ok
      return
    end

    name = params[:name].to_s.strip
    email = params[:email].to_s.strip
    subject = params[:subject].to_s.strip
    message = params[:message].to_s.strip

    if name.blank? || email.blank? || message.blank?
      render json: { ok: false, error: "Merci de renseigner votre nom, votre email et votre message." }, status: :unprocessable_entity
      return
    end

    unless email.match?(URI::MailTo::EMAIL_REGEXP)
      render json: { ok: false, error: "Merci d'indiquer une adresse email valide." }, status: :unprocessable_entity
      return
    end

    payload = {
      received_at: Time.current.iso8601,
      name: name[0, 120],
      email: email[0, 180],
      subject: subject[0, 200],
      message: message[0, 4000],
      ip: request.remote_ip
    }

    storage_dir = Rails.root.join("storage")
    FileUtils.mkdir_p(storage_dir)
    filename = Rails.env.test? ? "contact_messages_test.jsonl" : "contact_messages.jsonl"
    File.open(storage_dir.join(filename), "a") do |f|
      f.puts(JSON.generate(payload))
    end

    Rails.logger.info("[Portfolio Contact] Message received from #{payload[:name]} <#{payload[:email]}>")

    render json: {
      ok: true,
      message: "Merci #{name.split.first}, votre message a bien été enregistré."
    }, status: :created
  end
end
