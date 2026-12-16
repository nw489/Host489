@Post('register')
async register(
  @Body() body: { username: string; password: string },
  @Session() session: any,
) {
  const user = this.authService.register(body.username, body.password);
  session.userId = user.id;
  session.username = user.username;
  session.role = user.role;

  await new Promise<void>((resolve, reject) => {
    session.save((err: any) => (err ? reject(err) : resolve()));
  });

  return { success: true, role: user.role, username: user.username };
}

@Post('login')
async login(
  @Body() body: { username: string; password: string },
  @Session() session: any,
) {
  const user = this.authService.login(body.username, body.password);
  session.userId = user.id;
  session.username = user.username;
  session.role = user.role;

  await new Promise<void>((resolve, reject) => {
    session.save((err: any) => (err ? reject(err) : resolve()));
  });

  return { success: true, role: user.role, username: user.username };
}
